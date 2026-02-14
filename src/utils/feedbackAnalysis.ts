interface FeedbackTip {
  title: string;
  description: string;
  priority: number;
}

export function generateFeedback(wpm: number, accuracy: number, errors: Array<{ type: string; count: number }>): FeedbackTip[] {
  const tips: FeedbackTip[] = [];

  // Speed-based feedback
  if (wpm < 20) {
    tips.push({
      title: 'Öva på grundläggande fingersättning',
      description: 'Försök att använda rätt finger för varje tangent. Detta kommer att öka din skrivhastighet med tiden.',
      priority: 1
    });
  } else if (wpm < 40) {
    tips.push({
      title: 'Fokusera på flyt',
      description: 'Du har bra grundteknik! Försök nu att skriva mer flytande utan att stanna upp mellan orden.',
      priority: 2
    });
  }

  // Accuracy-based feedback
  if (accuracy < 90) {
    tips.push({
      title: 'Sakta ner och var noggrann',
      description: 'Det är bättre att skriva långsammare och korrekt än snabbt med många fel.',
      priority: 1
    });
  }

  // Error-specific feedback
  const errorTypes = new Map(errors.map(e => [e.type, e.count]));

  if (errorTypes.get('Stor/liten bokstav')) {
    tips.push({
      title: 'Var uppmärksam på stor och liten bokstav',
      description: 'Kom ihåg att meningar börjar med stor bokstav och namn stavas med stor bokstav.',
      priority: 2
    });
  }

  if (errorTypes.get('Mellanslag')) {
    tips.push({
      title: 'Kontrollera dina mellanslag',
      description: 'Använd bara ett mellanslag mellan ord. Dubbelkolla att du inte missar mellanslag eller lägger till för många.',
      priority: 2
    });
  }

  if (errorTypes.get('Skiljetecken')) {
    tips.push({
      title: 'Öva på skiljetecken',
      description: 'Var noga med punkt, komma och andra skiljetecken. Läs igenom texten noggrant innan du skriver.',
      priority: 2
    });
  }

  if (errorTypes.get('Stavning')) {
    tips.push({
      title: 'Förbättra din stavning',
      description: 'Läs måltexten noga innan du börjar skriva. Var extra uppmärksam på svenska bokstäver som å, ä och ö.',
      priority: 1
    });
  }

  return tips.sort((a, b) => a.priority - b.priority);
}