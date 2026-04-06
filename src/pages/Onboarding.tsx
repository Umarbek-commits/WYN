import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import wynLogo from "@/assets/wyn-logo.png";

const goals = [
  { value: "exam", label: "Подготовка к экзаменам (IELTS, SAT, ОРТ)" },
  { value: "language", label: "Изучение языков" },
  { value: "hackathon", label: "Хакатоны" },
  { value: "debate", label: "Дебаты" },
  { value: "project", label: "Проектная работа" },
  { value: "other", label: "Другое" },
];

const skillLevels = [
  { value: "beginner", label: "Начинающий" },
  { value: "intermediate", label: "Средний" },
  { value: "advanced", label: "Продвинутый" },
];

const interestOptions = [
  "Программирование",
  "Дизайн",
  "Маркетинг",
  "Бизнес",
  "Наука",
  "Образование",
  "Языки",
  "Лидерство",
  "Волонтёрство",
  "Творчество",
];

const languageOptions = [
  "Русский",
  "Английский",
  "Кыргызский",
  "Казахский",
  "Узбекский",
  "Турецкий",
  "Французский",
  "Немецкий",
];

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [skillLevel, setSkillLevel] = useState("beginner");
  const [interests, setInterests] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [telegram, setTelegram] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const toggleItem = (arr: string[], setArr: (v: string[]) => void, val: string) => {
    setArr(arr.includes(val) ? arr.filter((i) => i !== val) : [...arr, val]);
  };

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          goal: goal as any,
          skill_level: skillLevel as any,
          interests,
          languages,
          city,
          bio,
          telegram_username: telegram,
          onboarding_completed: true,
        })
        .eq("user_id", user.id);

      if (error) throw error;
      toast({ title: "Профиль заполнен!", description: "Ищем вам партнёров..." });
      navigate("/dashboard");
    } catch (error: any) {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    // Step 0: Goal
    <div key="goal" className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">Какая у вас цель?</h2>
      <p className="text-muted-foreground">Выберите основную цель на платформе</p>
      <RadioGroup value={goal} onValueChange={setGoal} className="space-y-3">
        {goals.map((g) => (
          <div key={g.value} className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/40 transition-colors cursor-pointer">
            <RadioGroupItem value={g.value} id={g.value} />
            <Label htmlFor={g.value} className="cursor-pointer flex-1">{g.label}</Label>
          </div>
        ))}
      </RadioGroup>
    </div>,

    // Step 1: Skill level
    <div key="skill" className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">Ваш уровень</h2>
      <p className="text-muted-foreground">Оцените свой уровень подготовки</p>
      <RadioGroup value={skillLevel} onValueChange={setSkillLevel} className="space-y-3">
        {skillLevels.map((s) => (
          <div key={s.value} className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/40 transition-colors cursor-pointer">
            <RadioGroupItem value={s.value} id={s.value} />
            <Label htmlFor={s.value} className="cursor-pointer flex-1">{s.label}</Label>
          </div>
        ))}
      </RadioGroup>
    </div>,

    // Step 2: Interests
    <div key="interests" className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">Ваши интересы</h2>
      <p className="text-muted-foreground">Выберите все что подходит</p>
      <div className="grid grid-cols-2 gap-3">
        {interestOptions.map((interest) => (
          <div
            key={interest}
            onClick={() => toggleItem(interests, setInterests, interest)}
            className={`p-3 rounded-lg border text-sm font-medium cursor-pointer transition-all ${
              interests.includes(interest)
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:border-primary/40"
            }`}
          >
            {interest}
          </div>
        ))}
      </div>
    </div>,

    // Step 3: Languages
    <div key="languages" className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">Языки</h2>
      <p className="text-muted-foreground">На каких языках вы общаетесь?</p>
      <div className="grid grid-cols-2 gap-3">
        {languageOptions.map((lang) => (
          <div
            key={lang}
            onClick={() => toggleItem(languages, setLanguages, lang)}
            className={`p-3 rounded-lg border text-sm font-medium cursor-pointer transition-all ${
              languages.includes(lang)
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:border-primary/40"
            }`}
          >
            {lang}
          </div>
        ))}
      </div>
    </div>,

    // Step 4: Info
    <div key="info" className="space-y-4">
      <h2 className="font-heading text-2xl font-bold">О себе</h2>
      <p className="text-muted-foreground">Расскажите немного о себе</p>
      <div className="space-y-3">
        <div className="space-y-2">
          <Label>Город</Label>
          <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Бишкек" />
        </div>
        <div className="space-y-2">
          <Label>Telegram</Label>
          <Input value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder="@username" />
        </div>
        <div className="space-y-2">
          <Label>Bio</Label>
          <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Расскажите о себе и чего хотите достичь..." rows={3} />
        </div>
      </div>
    </div>,
  ];

  const canNext = step === 0 ? !!goal : true;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-6">
          <img src={wynLogo} alt="WYN" className="w-12 h-12 mx-auto mb-3 object-contain" />
          <div className="flex justify-center gap-2 mb-6">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i <= step ? "w-8 bg-primary" : "w-4 bg-border"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {steps[step]}
          </motion.div>

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                Назад
              </Button>
            )}
            {step < steps.length - 1 ? (
              <Button onClick={() => setStep(step + 1)} disabled={!canNext} className="flex-1">
                Далее
              </Button>
            ) : (
              <Button onClick={handleFinish} disabled={loading} className="flex-1">
                {loading ? "Сохранение..." : "Готово →"}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Onboarding;
