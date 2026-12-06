import { getProfile } from "@/lib/content";
import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { ContactClient } from "@/components/contact/ContactClient";

export default function ContactPage() {
  const profile = getProfile();

  return (
    <SubPageShell
      badge="MESSENGER POST"
      title="伝書鳩ポスト（お問い合わせ）"
      subtitle="制作のご相談・コラボのお誘い・写真の感想など、お気軽にメッセージをお送りください。"
    >
      <ContactClient profile={profile} />
    </SubPageShell>
  );
}
