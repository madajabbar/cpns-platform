export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        gap: "0.5rem",
      }}
    >
      <h1 style={{ margin: 0, fontSize: "3rem" }}>MisiNIP</h1>
      <p style={{ margin: 0, color: "#555" }}>
        Sistem CPNS gamifikasi — fondasi monorepo.
      </p>
    </main>
  );
}
