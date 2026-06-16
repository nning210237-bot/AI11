"use client";

import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";
import { LEVELS, MEDIA_TYPES, TOPICS } from "@/lib/constants";
import { useState } from "react";

export default function VirtiBuilderPage() {
  const [title, setTitle] = useState("兒童語言障礙評估結果解釋 Virti OSCE");
  const [topic, setTopic] = useState("兒童語言評估");
  const [level, setLevel] = useState("PGY");
  const [duration, setDuration] = useState("8-10分鐘");
  const [virtualHumanRole, setVirtualHumanRole] = useState("家長");
  const [teacherNeed, setTeacherNeed] = useState("");
  const [mediaType, setMediaType] = useState("語言樣本");
  const [mediaDescription, setMediaDescription] = useState("");
  const [lesson, setLesson] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function generateVirtiLesson() {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/virti/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, topic, level, duration, virtualHumanRole, teacherNeed, mediaType, mediaDescription }),
    });
    const data = await res.json();
    setLesson(data.lesson || "");
    setPrompt(data.prompt || "");
    setLoading(false);
    setMessage(data.source === "openai" ? "已使用 OpenAI 生成 Virti OSCE 教案。" : "目前使用備用教案。若要完整AI生成，請設定 OPENAI_API_KEY。");
  }

  function copyLesson() {
    navigator.clipboard.writeText(lesson);
    setMessage("已複製教案內容，可貼到 Virti Virtual Human。");
  }

  function downloadLesson() {
    const blob = new Blob([lesson], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "virti-osce"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <PageHeader title="Virti OSCE 教案生成器" description="將完整 Virti Virtual Human OSCE Prompt 套用到平台模板，生成可直接貼入 Virti 的教案。" />

      <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
        <div className="space-y-4">
          <Card title="教案設定">
            <label className="text-sm font-bold">教案名稱</label>
            <input className="w-full border rounded-xl p-2 mt-1 mb-3" value={title} onChange={(e) => setTitle(e.target.value)} />

            <label className="text-sm font-bold">教案主題</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {TOPICS.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">學員程度</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">建議時間</label>
            <input className="w-full border rounded-xl p-2 mt-1 mb-3" value={duration} onChange={(e) => setDuration(e.target.value)} />

            <label className="text-sm font-bold">AI虛擬人角色</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={virtualHumanRole} onChange={(e) => setVirtualHumanRole(e.target.value)}>
              <option>家長</option><option>病人</option><option>照顧者</option><option>教師</option><option>考官</option>
            </select>

            <label className="text-sm font-bold">多媒體教材類型</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={mediaType} onChange={(e) => setMediaType(e.target.value)}>
              {MEDIA_TYPES.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">多媒體教材說明</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 mb-3 min-h-20" placeholder="例如：語言樣本顯示孩子多以2-3詞短句表達。" value={mediaDescription} onChange={(e) => setMediaDescription(e.target.value)} />

            <label className="text-sm font-bold">教師補充需求</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 min-h-28" placeholder="例如：聚焦家長焦慮、評估結果解釋、家庭建議與早療轉介。" value={teacherNeed} onChange={(e) => setTeacherNeed(e.target.value)} />

            <button onClick={generateVirtiLesson} disabled={loading} className="mt-4 rounded-xl bg-teach-700 text-white px-4 py-2 disabled:opacity-50">
              {loading ? "生成中..." : "生成 Virti OSCE 教案"}
            </button>
            {message ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{message}</p> : null}
          </Card>

          <Card title="匯出">
            <div className="flex flex-wrap gap-2">
              <button onClick={copyLesson} disabled={!lesson} className="rounded-xl bg-teach-50 text-teach-700 px-4 py-2 disabled:opacity-50">複製教案</button>
              <button onClick={downloadLesson} disabled={!lesson} className="rounded-xl bg-slate-100 text-slate-700 px-4 py-2 disabled:opacity-50">下載 Markdown</button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Virti教案內容">
            {lesson ? <textarea className="w-full min-h-[720px] rounded-xl border p-4 leading-7 font-mono text-sm" value={lesson} onChange={(e) => setLesson(e.target.value)} /> : <p className="text-slate-500">請先設定主題並按下「生成 Virti OSCE 教案」。</p>}
          </Card>
          <Card title="實際送出的Prompt">
            {prompt ? <textarea className="w-full min-h-80 rounded-xl border p-4 leading-7 font-mono text-xs" value={prompt} onChange={(e) => setPrompt(e.target.value)} /> : <p className="text-slate-500">尚未生成。</p>}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
