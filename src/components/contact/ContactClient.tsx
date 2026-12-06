"use client";

import React, { useState } from "react";
import { ExternalLink, Mail, Send, CheckCircle2 } from "lucide-react";
import { ProfileData } from "@/lib/content";
import { RpgWindow } from "@/components/rpg-ui/RpgWindow";
import { sound } from "@/lib/sound";

export function ContactClient({ profile }: { profile: ProfileData }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    sound.playChest();
    setSent(true);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-7">
        <RpgWindow title="でんしょばと便 / MESSAGE" className="p-5 sm:p-6">
          {sent ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-rpg-mint mx-auto" />
              <h2 className="font-pixel text-xl text-rpg-gold">
                伝書鳩が飛び立ちました！
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                {name} さんからのメッセージを受領しました（※現在デモフォームとして動作しています）。
              </p>
              <button
                type="button"
                onClick={() => {
                  sound.playCursor();
                  setName("");
                  setEmail("");
                  setMessage("");
                  setSent(false);
                }}
                className="rpg-window px-4 py-2 font-pixel text-xs text-white hover:text-rpg-gold mt-2"
              >
                ▶ あたらしい手紙を書く
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-pixel text-xs text-rpg-gold mb-1.5">
                  おなまえ（冒険者名） *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例：たびびと 太郎"
                  className="w-full px-3 py-2 rounded bg-[#081026] border-2 border-white/40 focus:border-rpg-gold outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block font-pixel text-xs text-rpg-gold mb-1.5">
                  メールアドレス
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 rounded bg-[#081026] border-2 border-white/40 focus:border-rpg-gold outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block font-pixel text-xs text-rpg-gold mb-1.5">
                  ご用件・メッセージ *
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="制作のご相談、撮影のご依頼、サイトの感想などお気軽にどうぞ！"
                  className="w-full px-3 py-2 rounded bg-[#081026] border-2 border-white/40 focus:border-rpg-gold outline-none text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="rpg-window bg-[#132347] px-5 py-2.5 font-pixel text-sm text-rpg-gold hover:bg-rpg-gold hover:text-rpg-navy transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>伝書鳩をとばす</span>
              </button>
            </form>
          )}
        </RpgWindow>
      </div>

      <div className="md:col-span-5 space-y-4">
        <RpgWindow title="SNS / LINKS" className="p-5">
          <p className="text-xs sm:text-sm text-slate-300 mb-4 leading-relaxed">
            制作の進捗や日々のスナップ写真はこちらでも発信しています。
          </p>
          <ul className="space-y-2.5">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded bg-[#132347] border border-white/25 hover:border-rpg-gold transition-colors group"
                >
                  <div>
                    <div className="font-pixel text-sm text-white group-hover:text-rpg-gold">
                      {s.label}
                    </div>
                    <div className="text-xs text-sky-300">{s.handle}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-rpg-gold" />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-slate-300">
            <Mail className="w-4 h-4 text-rpg-gold shrink-0" />
            <span>本番運用時は Formspree / Resend 等へ接続できます。</span>
          </div>
        </RpgWindow>
      </div>
    </div>
  );
}
