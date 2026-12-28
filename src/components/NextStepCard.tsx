import { useTr } from "@/i18n/useTr";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, RotateCcw, Gamepad2, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface NextStepCardProps {
  completedType: "lesson" | "quiz" | "game";
  lessonSection?: string;
}

interface NextStep {
  icon: React.ReactNode;
  label: string;
  description: string;
  action: () => void;
  variant?: "default" | "outline";
}

export function NextStepCard({ completedType, lessonSection }: NextStepCardProps) {
  const navigate = useNavigate();
  const tr = useTr();

  const getNextSteps = (): NextStep[] => {
    const steps: NextStep[] = [];

    if (completedType === "lesson") {
      steps.push({
        icon: <RotateCcw className="h-4 w-4" />,
        label: tr("Review Vocabulary", "مراجعة المفردات"),
        description: tr("Reinforce what you learned with spaced repetition", "تثبيت ما تعلمته بالمراجعة المتباعدة"),
        action: () => navigate("/review"),
        variant: "default",
      });

      if (lessonSection !== "exercises") {
        steps.push({
          icon: <BookOpen className="h-4 w-4" />,
          label: tr("Practice Exercises", "حل التمارين"),
          description: tr("Test your understanding with exercises", "اختبار الفهم بالتمارين"),
          action: () => navigate("/textbook"),
          variant: "outline",
        });
      }

      steps.push({
        icon: <Gamepad2 className="h-4 w-4" />,
        label: tr("Play a Game", "لعب لعبة"),
        description: tr("Make learning fun with vocabulary games", "تعلم ممتع بألعاب المفردات"),
        action: () => navigate("/games"),
        variant: "outline",
      });
    } else if (completedType === "quiz") {
      steps.push({
        icon: <BookOpen className="h-4 w-4" />,
        label: tr("Continue Learning", "متابعة التعلم"),
        description: tr("Move on to the next lesson", "الانتقال إلى الدرس التالي"),
        action: () => navigate("/textbook"),
        variant: "default",
      });
      steps.push({
        icon: <RotateCcw className="h-4 w-4" />,
        label: tr("Review Vocabulary", "مراجعة المفردات"),
        description: tr("Reinforce words with spaced repetition", "تثبيت الكلمات بالمراجعة المتباعدة"),
        action: () => navigate("/review"),
        variant: "outline",
      });
    } else {
      steps.push({
        icon: <BookOpen className="h-4 w-4" />,
        label: tr("Back to Lessons", "العودة إلى الدروس"),
        description: tr("Continue your learning journey", "متابعة رحلة التعلم"),
        action: () => navigate("/textbook"),
        variant: "default",
      });
      steps.push({
        icon: <RotateCcw className="h-4 w-4" />,
        label: tr("Review Vocabulary", "مراجعة المفردات"),
        description: tr("Practice with spaced repetition", "التدرب بالمراجعة المتباعدة"),
        action: () => navigate("/review"),
        variant: "outline",
      });
    }

    return steps;
  };

  const steps = getNextSteps();

  return (
    <Card className="border border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-center gap-2 mb-3">
          <ChevronRight className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold text-foreground">{tr("What's next?", "ما الخطوة التالية؟")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {steps.map((step) => (
            <Button
              key={step.label}
              variant={step.variant ?? "outline"}
              size="sm"
              onClick={step.action}
              className="gap-1.5 text-xs h-8"
              title={step.description}
            >
              {step.icon}
              {step.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
