"use client";

import { useState, useEffect } from "react";
import { KanbanBoard } from "./components/KanbanBoard";

export default function Home() {
  const [user, setUser] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setIsMounted(true);
    const loggedUser = localStorage.getItem("taskflow-session");
    if (loggedUser) setUser(loggedUser);
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (username.trim().length < 3 || password.length < 4) {
      setError("Kullanıcı adı min. 3, şifre min. 4 karakter olmalıdır.");
      return;
    }

    const storedUsers = JSON.parse(localStorage.getItem("taskflow-users") || "[]");

    if (isLoginView) {
      const foundUser = storedUsers.find(
        (u: any) => u.username === username.trim() && u.password === password
      );
      if (foundUser) {
        localStorage.setItem("taskflow-session", foundUser.username);
        setUser(foundUser.username);
      } else {
        setError("Hatalı kullanıcı adı veya şifre!");
      }
    } else {
      const userExists = storedUsers.some((u: any) => u.username === username.trim());
      if (userExists) {
        setError("Bu kullanıcı adı zaten alınmış.");
      } else {
        const newUser = { username: username.trim(), password };
        localStorage.setItem("taskflow-users", JSON.stringify([...storedUsers, newUser]));
        localStorage.setItem("taskflow-session", newUser.username);
        setUser(newUser.username);
      }
    }
  };

  if (!isMounted) return <div className="min-h-screen bg-[#0f172a]" />;

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-[#0f172a]">
        <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 w-full max-w-md shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-50 tracking-tight mb-2">TaskFlow</h1>
            <p className="text-slate-400 text-sm">{isLoginView ? "Giriş Yap" : "Hesap Oluştur"}</p>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center">{error}</div>}
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-50 focus:border-blue-500 outline-none" placeholder="Kullanıcı adı" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-50 focus:border-blue-500 outline-none" placeholder="Şifre" />
            <button type="submit" className="w-full py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 transition-colors">
              {isLoginView ? "Giriş Yap" : "Kayıt Ol"}
            </button>
          </form>
          <button onClick={() => { setIsLoginView(!isLoginView); setError(""); }} className="w-full mt-6 text-sm text-slate-400 hover:text-blue-400">
            {isLoginView ? "Hesabınız yok mu? Kayıt olun" : "Zaten hesabınız var mı? Giriş yapın"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-[#0f172a]">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-50">TaskFlow</h1>
          <p className="text-slate-400">Hoş geldin, @{user}</p>
        </div>
        <button onClick={() => { localStorage.removeItem("taskflow-session"); setUser(null); }} className="text-sm text-slate-400 hover:text-red-400">Çıkış Yap</button>
      </div>
      <KanbanBoard />
    </main>
  );
}