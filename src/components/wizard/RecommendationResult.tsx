import type { RecommendationResult as Result } from "@/lib/types";
import { getProductById } from "@/data/products";
import { featureLabel } from "@/data/features";
import { formatPrice } from "@/lib/utils";
import type { SupportFeatureKey } from "@/lib/types";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/components/providers/Providers";

type Props = {
  result: Result;
  onRestart: () => void;
};

/** Generate and download a PDF of the recommendation using jsPDF. */
async function downloadRecommendationPdf(result: Result) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  let y = margin;

  const line = (text: string, size = 11, bold = false, gap = 16) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width) as string[];
    for (const l of lines) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(l, margin, y);
      y += gap;
    }
  };

  line("TaxAdvisor — Product Recommendation", 18, true, 26);
  line(new Date().toLocaleString(), 9, false, 22);

  line(`Recommended: ${result.recommendedProductName}`, 14, true, 20);
  line(`Price: ${result.price === 0 ? "Free" : `$${result.price} CAD`}`, 11, false, 16);
  line(`Confidence: ${result.confidence}`, 11, false, 22);

  line("Why we recommend this", 12, true, 18);
  for (const reason of result.reasons) line(`- ${reason}`);
  y += 6;

  if (result.matchedInputs.length > 0) {
    line("Matched inputs", 12, true, 18);
    line(result.matchedInputs.map((f) => featureLabel(f as SupportFeatureKey)).join(", "));
    y += 6;
  }

  if (result.optionalUpgrade) {
    line("Optional upgrade", 12, true, 18);
    line(`${result.optionalUpgrade.productName}: ${result.optionalUpgrade.reason}`);
    y += 6;
  }

  if (result.warnings && result.warnings.length > 0) {
    line("Things to keep in mind", 12, true, 18);
    for (const w of result.warnings) line(`- ${w}`);
    y += 6;
  }

  line(result.disclaimer, 9, false, 14);

  doc.save(`taxadvisor-recommendation-${result.recommendedProductId}.pdf`);
}

const CONFIDENCE_VARIANT: Record<Result["confidence"], "success" | "warning" | "default"> = {
  high: "success",
  medium: "warning",
  low: "default",
};

export function RecommendationResultView({ result, onRestart }: Props) {
  const { t } = useLanguage();
  const {
    recommendedProductId,
    recommendedProductName,
    price,
    confidence,
    reasons,
    matchedInputs,
    optionalUpgrade,
    warnings,
    disclaimer,
  } = result;

  const product = getProductById(recommendedProductId);

  return (
    <div className="space-y-6">
      {/* Recommended product */}
      <Card className="border-2 border-brand-200 bg-brand-50/50">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant="success">Recommended product</Badge>
          <Badge variant={CONFIDENCE_VARIANT[confidence]}>{confidence} confidence</Badge>
        </div>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <CardTitle className="text-2xl">{recommendedProductName}</CardTitle>
            <span className="whitespace-nowrap text-2xl font-bold text-brand-600">
              {formatPrice(price)}
            </span>
          </div>
          {product && <CardDescription className="text-base">{product.description}</CardDescription>}
        </CardHeader>

        {product && (
          <div className="flex flex-wrap gap-1.5">
            {product.bestFor.map((tag) => (
              <Badge key={tag} variant="info">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {/* Reasons */}
      {reasons.length > 0 && (
        <Card>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Why we recommend this
          </h3>
          <ul className="space-y-1.5 text-slate-700">
            {reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <span className="mt-0.5 text-accent-600">✓</span>
                {reason}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Matched inputs */}
      {matchedInputs.length > 0 && (
        <Card>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Matched inputs
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {matchedInputs.map((input) => (
              <Badge key={input} variant="info">
                {featureLabel(input as SupportFeatureKey)}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Optional upgrade */}
      {optionalUpgrade && (
        <Card className="border-2 border-accent-200 bg-accent-50/40">
          <div className="mb-2">
            <Badge variant="success">Optional upgrade</Badge>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-slate-900">{optionalUpgrade.productName}</p>
              <p className="mt-1 text-sm text-slate-600">{optionalUpgrade.reason}</p>
            </div>
            {(() => {
              const up = getProductById(optionalUpgrade.productId);
              return up ? (
                <span className="whitespace-nowrap font-bold text-accent-700">
                  {formatPrice(up.price)}
                </span>
              ) : null;
            })()}
          </div>
        </Card>
      )}

      {/* Warnings */}
      {warnings && warnings.length > 0 && (
        <Card className="border-2 border-amber-200 bg-amber-50/50">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800">
            <span aria-hidden>⚠️</span> Things to keep in mind
          </h3>
          <ul className="space-y-1.5 text-sm text-amber-900">
            {warnings.map((warning) => (
              <li key={warning} className="flex items-start gap-2">
                <span className="mt-0.5">•</span>
                {warning}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Disclaimer */}
      <p className="rounded-lg bg-slate-100 p-4 text-center text-xs text-slate-500">{disclaimer}</p>

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="outline" onClick={onRestart}>
          {t("common.startOver")}
        </Button>
        <Button variant="secondary" onClick={() => downloadRecommendationPdf(result)}>
          {t("common.downloadPdf")}
        </Button>
        <Button variant="primary" onClick={() => (window.location.href = "/assistant")}>
          {t("common.askAssistant")}
        </Button>
        <Button variant="ghost" onClick={() => (window.location.href = "/compare")}>
          {t("common.compareProducts")}
        </Button>
      </div>
    </div>
  );
}
