import DocumentAnalyzer from "../../component/layout/DocumentAnalyzer";

export default function Page() {
  return (
    <DocumentAnalyzer
      title="Excel Analyzer"
      accept=".xls,.xlsx,.csv"
    />
  );
}