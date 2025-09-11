import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function JsonExcelUpload() {
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    if (!jsonFile) return;
    setBusy(true);
    try {
      const { api } = await import("@/lib/api");
      // Persist estimation and return generated Excel
      const blob = await api.tools.importAndExcel(jsonFile);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (jsonFile.name.replace(/\.[^.]+$/, "") || "estimation") + ".xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle>Import Estimation & Populate Excel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <input type="file" accept="application/json" onChange={(e) => setJsonFile(e.target.files?.[0] || null)} />
        <Button disabled={!jsonFile || busy} onClick={handleDownload} className="btn-primary">
          {busy ? "Processing..." : "Upload JSON → Download Excel"}
        </Button>
      </CardContent>
    </Card>
  );
}


