import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Users, Target, LogOut, Zap, MessageCircle, User, Search } from "lucide-react";
import wynLogo from "@/assets/wyn-logo.png";

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  goal: string | null;
  skill_level: string | null;
  interests: string[] | null;
  languages: string[] | null;
  city: string | null;
  bio: string | null;
  telegram_username: string | null;
  onboarding_completed: boolean | null;
}

interface Match {
  id: string;
  match_score: number | null;
  status: string | null;
  requester_id: string;
  matched_id: string;
}

const goalLabels: Record<string, string> = {
  exam: "Экзамены",
  language: "Языки",
  hackathon: "Хакатоны",
  debate: "Дебаты",
  project: "Проекты",
  other: "Другое",
};

const levelLabels: Record<string, string> = {
  beginner: "Начинающий",
  intermediate: "Средний",
  advanced: "Продвинутый",
};

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [matches, setMatches] = useState<(Match & { profile: Profile })[]>([]);
  const [suggestions, setSuggestions] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [tab, setTab] = useState<"matches" | "find">("find");

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);

    // Load profile
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (profileData) {
      setProfile(profileData as Profile);

      if (!profileData.onboarding_completed) {
        navigate("/onboarding");
        return;
      }

      // Load matches
      const { data: matchData } = await supabase
        .from("matches")
        .select("*")
        .or(`requester_id.eq.${profileData.id},matched_id.eq.${profileData.id}`)
        .eq("status", "accepted");

      if (matchData && matchData.length > 0) {
        const otherIds = matchData.map((m) =>
          m.requester_id === profileData.id ? m.matched_id : m.requester_id
        );
        const { data: profiles } = await supabase
          .from("profiles")
          .select("*")
          .in("id", otherIds);

        const enriched = matchData.map((m) => ({
          ...m,
          profile: (profiles?.find(
            (p) => p.id === (m.requester_id === profileData.id ? m.matched_id : m.requester_id)
          ) || {}) as Profile,
        }));
        setMatches(enriched);
      }

      // Load suggestions (same goal, not self)
      await findMatches(profileData as Profile);
    }

    setLoading(false);
  };

  const findMatches = async (p: Profile) => {
    setMatchingLoading(true);
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("onboarding_completed", true)
      .neq("user_id", user!.id);

    if (data) {
      // Score-based matching
      const scored = data.map((candidate) => {
        let score = 0;
        if (candidate.goal === p.goal) score += 40;
        if (candidate.skill_level === p.skill_level) score += 20;

        const commonInterests = (candidate.interests || []).filter((i: string) =>
          (p.interests || []).includes(i)
        );
        score += commonInterests.length * 10;

        const commonLangs = (candidate.languages || []).filter((l: string) =>
          (p.languages || []).includes(l)
        );
        score += commonLangs.length * 5;

        if (candidate.city === p.city && p.city) score += 10;

        return { ...candidate, matchScore: score };
      });

      scored.sort((a, b) => b.matchScore - a.matchScore);
      setSuggestions(scored.slice(0, 10) as Profile[]);
    }
    setMatchingLoading(false);
  };

  const sendMatchRequest = async (targetProfileId: string) => {
    if (!profile) return;
    try {
      const { error } = await supabase.from("matches").insert({
        requester_id: profile.id,
        matched_id: targetProfileId,
        status: "pending",
      });
      if (error) throw error;
      toast({ title: "Запрос отправлен!", description: "Ожидайте ответа" });
    } catch (error: any) {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={wynLogo} alt="WYN" className="w-8 h-8 object-contain" />
            <span className="font-heading font-semibold">WYN</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {profile?.full_name || user?.email}
            </span>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Profile Summary */}
        <motion.div
          className="p-6 rounded-xl border border-border bg-card mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-heading text-2xl font-bold mb-1">
                Привет, {profile?.full_name || "пользователь"}! 👋
              </h1>
              <p className="text-muted-foreground text-sm">
                {goalLabels[profile?.goal || ""] || "Цель не указана"} •{" "}
                {levelLabels[profile?.skill_level || ""] || "Уровень не указан"} •{" "}
                {profile?.city || "Город не указан"}
              </p>
              {profile?.interests && profile.interests.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {profile.interests.map((i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      {i}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate("/onboarding")}>
              Редактировать
            </Button>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={tab === "find" ? "default" : "outline"}
            onClick={() => setTab("find")}
            className="gap-2"
          >
            <Search className="w-4 h-4" />
            Найти партнёров
          </Button>
          <Button
            variant={tab === "matches" ? "default" : "outline"}
            onClick={() => setTab("matches")}
            className="gap-2"
          >
            <Users className="w-4 h-4" />
            Мои матчи ({matches.length})
          </Button>
        </div>

        {/* Content */}
        {tab === "find" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-semibold">Рекомендации для вас</h2>
              <Button variant="outline" size="sm" onClick={() => profile && findMatches(profile)} disabled={matchingLoading}>
                <Zap className="w-4 h-4 mr-1" />
                {matchingLoading ? "Поиск..." : "Обновить"}
              </Button>
            </div>

            {suggestions.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Пока нет подходящих партнёров.</p>
                <p className="text-sm mt-1">Пригласите друзей в WYN!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {suggestions.map((s, i) => (
                  <motion.div
                    key={s.id}
                    className="p-5 rounded-xl border border-border bg-card card-hover"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-heading font-semibold">{s.full_name || "Аноним"}</h3>
                        <p className="text-xs text-muted-foreground">
                          {goalLabels[s.goal || ""] || ""} • {s.city || ""}
                        </p>
                      </div>
                      <div className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                        {levelLabels[s.skill_level || ""] || ""}
                      </div>
                    </div>

                    {s.bio && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{s.bio}</p>
                    )}

                    {s.interests && s.interests.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {s.interests.slice(0, 4).map((interest) => (
                          <span
                            key={interest}
                            className={`px-2 py-0.5 rounded-full text-xs ${
                              (profile?.interests || []).includes(interest)
                                ? "bg-primary/20 text-primary"
                                : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1" onClick={() => sendMatchRequest(s.id)}>
                        <Users className="w-3 h-3 mr-1" />
                        Подключиться
                      </Button>
                      {s.telegram_username && (
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                        >
                          <a
                            href={`https://t.me/${s.telegram_username.replace("@", "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageCircle className="w-3 h-3" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "matches" && (
          <div>
            <h2 className="font-heading text-xl font-semibold mb-4">Ваши партнёры</h2>
            {matches.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>У вас пока нет партнёров.</p>
                <p className="text-sm mt-1">Найдите партнёров во вкладке "Найти партнёров"</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {matches.map((m) => (
                  <div key={m.id} className="p-5 rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-heading font-semibold">{m.profile.full_name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {goalLabels[m.profile.goal || ""]} • {m.profile.city}
                        </p>
                      </div>
                      {m.profile.telegram_username && (
                        <Button size="sm" variant="outline" asChild>
                          <a
                            href={`https://t.me/${m.profile.telegram_username.replace("@", "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageCircle className="w-4 h-4 mr-1" />
                            Telegram
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
