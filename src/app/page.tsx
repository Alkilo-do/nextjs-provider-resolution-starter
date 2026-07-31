import ResolutionForm from "@/components/ResolutionForm";

export default function Home() {
  return (
    <main>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
        Orita — Provider Resolution Starter
      </h1>
      <p style={{ color: "#64748b", marginBottom: 32 }}>
        Search your provider network, apply eligibility rules, and return ranked provider-time options.
      </p>
      <ResolutionForm />
    </main>
  );
}
