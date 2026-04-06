import { motion } from "framer-motion";
import { Users, Target, Zap, Globe, Calendar, Award } from "lucide-react";
import wynLogo from "@/assets/wyn-logo.png";

const features = [
  {
    icon: Target,
    title: "Smart Matching",
    desc: "Укажите цель, навыки и интересы — система найдёт идеальных партнёров для учёбы и проектов.",
  },
  {
    icon: Users,
    title: "Команды за минуты",
    desc: "Хакатоны, дебаты, языковой обмен — создавайте группы автоматически.",
  },
  {
    icon: Zap,
    title: "Персонализация",
    desc: "Рекомендации грантов, стажировок и событий на основе вашего профиля.",
  },
  {
    icon: Globe,
    title: "Сообщество СНГ",
    desc: "Связь с молодёжью по всему региону — от Бишкека до Минска.",
  },
  {
    icon: Calendar,
    title: "Календарь событий",
    desc: "Вебинары, хакатоны и дебаты — всё в одном месте.",
  },
  {
    icon: Award,
    title: "Трекинг прогресса",
    desc: "Отслеживайте свой рост и достижения на платформе.",
  },
];

const useCases = [
  "Найти команду для хакатона",
  "Найти партнёра для языковой практики",
  "Создать дебатный клуб",
  "Собрать проектную команду",
  "Подготовиться к IELTS / SAT / ОРТ",
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const Hero = () => (
  <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
    {/* Background glow */}
    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

    <motion.img
      src={wynLogo}
      alt="WYN Logo"
      className="w-32 h-32 md:w-40 md:h-40 mb-8 object-contain"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    />

    <motion.h1
      className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold text-center max-w-4xl leading-tight"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      Объединяем молодёжь
      <span className="text-gradient"> для роста</span>
    </motion.h1>

    <motion.p
      className="mt-6 text-lg md:text-xl text-muted-foreground text-center max-w-2xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
    >
      WYN автоматически подбирает партнёров для учёбы, проектов и саморазвития по всему СНГ.
    </motion.p>

    <motion.div
      className="mt-10 flex flex-col sm:flex-row gap-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
    >
      <a
        href="https://t.me/"
        target="_blank"
        rel="noopener noreferrer"
        className="px-8 py-4 rounded-lg bg-primary text-primary-foreground font-heading font-semibold text-lg hover:brightness-110 transition-all duration-300 glow-border text-center"
      >
        Присоединиться
      </a>
      <a
        href="#features"
        className="px-8 py-4 rounded-lg border border-border text-foreground font-heading font-semibold text-lg hover:border-primary/50 transition-all duration-300 text-center"
      >
        Узнать больше
      </a>
    </motion.div>

    {/* Scroll indicator */}
    <motion.div
      className="absolute bottom-8 w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-1"
      animate={{ opacity: [0.3, 0.8, 0.3] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <motion.div
        className="w-1.5 h-1.5 rounded-full bg-primary"
        animate={{ y: [0, 16, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.div>
  </section>
);

const Features = () => (
  <section id="features" className="py-24 px-6">
    <div className="max-w-6xl mx-auto">
      <motion.h2
        className="font-heading text-3xl md:text-5xl font-bold text-center mb-4"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        Как это <span className="text-gradient">работает</span>
      </motion.h2>
      <motion.p
        className="text-muted-foreground text-center mb-16 max-w-xl mx-auto"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        Структура вместо хаоса. Автоматизация вместо ручного поиска.
      </motion.p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            className="p-6 rounded-xl border border-border bg-card card-hover"
            custom={i}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <f.icon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-heading text-xl font-semibold mb-2">{f.title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const UseCases = () => (
  <section className="py-24 px-6">
    <div className="max-w-4xl mx-auto">
      <motion.h2
        className="font-heading text-3xl md:text-5xl font-bold text-center mb-16"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        Что можно <span className="text-gradient">найти</span>
      </motion.h2>

      <div className="flex flex-wrap justify-center gap-4">
        {useCases.map((uc, i) => (
          <motion.div
            key={uc}
            className="px-6 py-3 rounded-full border border-border bg-secondary text-foreground font-body text-sm md:text-base card-hover cursor-default"
            custom={i}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {uc}
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const CTA = () => (
  <section className="py-24 px-6">
    <motion.div
      className="max-w-3xl mx-auto text-center p-12 rounded-2xl border border-primary/20 relative overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
      <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 relative z-10">
        Готовы начать?
      </h2>
      <p className="text-muted-foreground mb-8 relative z-10">
        Присоединяйтесь к сообществу молодых людей, которые растут вместе.
      </p>
      <a
        href="https://t.me/"
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 inline-block px-10 py-4 rounded-lg bg-primary text-primary-foreground font-heading font-semibold text-lg hover:brightness-110 transition-all duration-300 glow-border"
      >
        Начать сейчас →
      </a>
    </motion.div>
  </section>
);

const Footer = () => (
  <footer className="border-t border-border py-8 px-6">
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <img src={wynLogo} alt="WYN" className="w-8 h-8 object-contain" />
        <span className="font-heading font-semibold text-foreground">World Youth Network</span>
      </div>
      <p className="text-muted-foreground text-sm">© 2026 WYN. Все права защищены.</p>
    </div>
  </footer>
);

const Index = () => (
  <div className="min-h-screen bg-background">
    <Hero />
    <Features />
    <UseCases />
    <CTA />
    <Footer />
  </div>
);

export default Index;
