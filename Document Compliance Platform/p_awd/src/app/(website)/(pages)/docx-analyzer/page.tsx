import DocumentAnalyzer from "../../component/layout/DocumentAnalyzer";

export default function Page() {
  return (
    <DocumentAnalyzer
      title="Word Document Analyzer"
      accept=".doc,.docx"
    />
  );
}