import { QUESTIONS } from "@/data/questionnaire";
import { FEATURES, FEATURE_CATEGORIES, featuresByCategory } from "@/data/features";
import { getCatalog } from "@/lib/catalog";
import { isAuthenticated } from "@/lib/auth";
import { ProductAdmin } from "@/components/admin/ProductAdmin";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Admin · Products — TaxAdvisor",
  description: "View and validate product configuration.",
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const authed = await isAuthenticated();
  if (!authed) {
    return <AdminLogin />;
  }

  const grouped = featuresByCategory();
  const products = await getCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Admin · Product Configuration</h1>
        <p className="mt-2 text-lg text-slate-600">
          Configuration-driven view of the product catalog. Data is stored in{" "}
          <code className="rounded bg-slate-200 px-1.5 py-0.5 text-sm">MongoDB</code> and
          seeded from <code className="rounded bg-slate-200 px-1.5 py-0.5 text-sm">src/data/products.ts</code>.
        </p>
      </div>

      {/* Summary stats */}
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardTitle className="text-3xl text-brand-600">{products.length}</CardTitle>
          <CardDescription>Products configured</CardDescription>
        </Card>
        <Card>
          <CardTitle className="text-3xl text-brand-600">{FEATURES.length}</CardTitle>
          <CardDescription>Support features tracked</CardDescription>
        </Card>
        <Card>
          <CardTitle className="text-3xl text-brand-600">{QUESTIONS.length}</CardTitle>
          <CardDescription>Wizard questions</CardDescription>
        </Card>
      </div>

      {/* Product config + tools (client) */}
      <section className="mb-12">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Products</h2>
        <ProductAdmin products={products} />
      </section>

      {/* Feature definitions */}
      <section className="mb-12">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Feature Definitions</h2>
        {FEATURE_CATEGORIES.map((category) => (
          <Card key={category} className="mb-4">
            <CardHeader>
              <CardTitle>{category}</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left">
                    <th className="px-2 py-2 font-semibold text-slate-700">Key</th>
                    <th className="px-2 py-2 font-semibold text-slate-700">Label</th>
                    <th className="px-2 py-2 font-semibold text-slate-700">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped[category].map((feature) => (
                    <tr key={feature.key} className="border-b border-slate-50">
                      <td className="px-2 py-2 font-mono text-xs text-slate-500">{feature.key}</td>
                      <td className="px-2 py-2 text-slate-900">{feature.label}</td>
                      <td className="px-2 py-2 text-slate-600">{feature.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </section>

      {/* Questionnaire config */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-900">Questionnaire Configuration</h2>
        <div className="space-y-4">
          {QUESTIONS.map((question, index) => (
            <Card key={question.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>Step {index + 1}</Badge>
                  <Badge variant={question.required ? "warning" : "default"}>
                    {question.required ? "Required" : "Optional"}
                  </Badge>
                  <Badge variant="info">{question.type}</Badge>
                  {question.condition && (
                    <Badge variant="default">
                      Shown when {question.condition.questionId} = {question.condition.value}
                    </Badge>
                  )}
                  {question.optionalWhen && (
                    <Badge variant="default">
                      Optional when {question.optionalWhen.questionId} = {question.optionalWhen.value}
                    </Badge>
                  )}
                </div>
                <CardTitle className="mt-2">
                  {question.title}{" "}
                  <span className="font-mono text-sm font-normal text-slate-400">id: {question.id}</span>
                </CardTitle>
                <CardDescription>{question.prompt}</CardDescription>
              </CardHeader>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left">
                      <th className="px-2 py-2 font-semibold text-slate-700">Value</th>
                      <th className="px-2 py-2 font-semibold text-slate-700">Label</th>
                      <th className="px-2 py-2 font-semibold text-slate-700">Requires Features</th>
                    </tr>
                  </thead>
                  <tbody>
                    {question.options.map((option) => (
                      <tr key={option.value} className="border-b border-slate-50">
                        <td className="px-2 py-2 font-mono text-xs text-slate-500">{option.value}</td>
                        <td className="px-2 py-2 text-slate-900">
                          {option.label}
                          {option.exclusive && (
                            <Badge className="ml-2" variant="default">
                              exclusive
                            </Badge>
                          )}
                        </td>
                        <td className="px-2 py-2">
                          {option.requiresFeatures?.map((f) => (
                            <Badge key={f} className="mr-1">
                              {f}
                            </Badge>
                          )) ?? <span className="text-slate-400">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
