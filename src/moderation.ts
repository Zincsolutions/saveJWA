// Automatic guard for comments while they publish without manual approval.
// Anything that trips a rule is held as "pending" for review in /admin instead of going live.
const PROFANITY = /\b(f+u+c+k\w*|sh[i1]t\w*|b[i1]tch\w*|c+u+n+t\w*|asshole\w*|dick(head)?s?|pussy|bastard\w*|motherf\w*|wh[o0]re\w*|slut\w*|cocksuck\w*|twat\w*)\b/i;
const SLURS = /\b(n[i1]gg\w*|f[a4]gg?\w*|r[e3]t[a4]rd\w*|sp[i1]c|sp[i1]cks?|ch[i1]nks?|k[i1]kes?|wetbacks?|beaners?|tr[a4]nn(y|ies)|g[o0][o0]ks?|coons?|dykes?)\b/i;
const THREATS = /\b(kill|shoot|murder|hang|lynch|bomb|stab|burn down)\b[^.!?]{0,30}\b(him|her|them|you|chaffee|foley|sarmiento|wagner|nguyen|supervisors?|board)\b|\b(death to|should (die|be shot|be killed|hang)|deserves? to die)\b/i;
const CONTACT = /[\w.+-]+@[\w-]+\.[\w.]+|\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b/;
const JUNK = /(.)\1{9,}/;

export function holdReason(text: string): string | null {
  if (SLURS.test(text)) return "slur";
  if (THREATS.test(text)) return "threat";
  if (PROFANITY.test(text)) return "profanity";
  if (CONTACT.test(text)) return "personal info";
  if (JUNK.test(text)) return "spam";
  return null;
}
