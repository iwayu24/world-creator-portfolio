import { getWorks } from "@/lib/content";
import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { WorksClient } from "@/components/works/WorksClient";

export default function WorksPage() {
  const works = getWorks();

  return (
    <SubPageShell
      badge="WORKSHOP"
      title="工房（制作実績・プロジェクト）"
      subtitle="World Creator として設計・開発したインタラクティブWebや写真プロジェクトの記録です。"
    >
      <WorksClient works={works} />
    </SubPageShell>
  );
}
