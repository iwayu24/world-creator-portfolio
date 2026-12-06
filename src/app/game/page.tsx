import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { BattleArenaClient } from "@/components/minigame/BattleArenaClient";

export default function GamePage() {
  return (
    <SubPageShell
      badge="BATTLE ARENA"
      title="闘技場（コマンドバトル・ミニゲーム）"
      subtitle="村を歩いていた勇者キャラクターでそのまま遊べるドラクエ風コマンドバトル。勝利すると村のステータスもレベルアップします。"
    >
      <BattleArenaClient />
    </SubPageShell>
  );
}
