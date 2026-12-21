import {
  Activity, Archive, Ban, BarChart3, Bell, Building2, CalendarDays, CheckCircle2, CircleAlert, Clock, Coins, Flag, Gauge, HeartHandshake, HelpCircle,
  LayoutGrid, LifeBuoy, ListChecks, LogOut, Mail, Megaphone, Package, Phone, Play, Plus, Radio, Send, Settings, ShieldCheck, Sparkles, Star, TrendingUp,
  Trophy, UserRound, Users, UsersRound, Wallet, type LucideIcon,
} from "lucide-react";

export const IKONLAR = {
  sinif: LayoutGrid, odev: ListChecks, arsiv: Archive, anlatim: Play, turnuva: Trophy, canli: Radio, bayrak: Flag, mesaj: Mail, genel: Gauge, kisi: UserRound,
  yildizlar: Sparkles, ekle: Plus, kalp: UsersRound, ekip: Users, bina: Building2, liste: BarChart3, onay: CheckCircle2, artis: TrendingUp, yildiz: Star, destek: HelpCircle,
  rehber: HeartHandshake, ayar: Settings, paket: Package, altin: Coins, saat: Clock, moderasyon: ShieldCheck, gonder: Send, telefon: Phone, para: Wallet,
  uyari: CircleAlert, nabiz: Activity, engel: Ban, takvim: CalendarDays, duyuru: Megaphone, zil: Bell, cikis: LogOut, yardim: LifeBuoy,
} satisfies Record<string, LucideIcon>;
export type IkonAdi = keyof typeof IKONLAR;

export function Ikon({ ad, boyut = 18 }: { ad: IkonAdi; boyut?: number }) {
  const I = IKONLAR[ad];
  return <I size={boyut} strokeWidth={2.2} aria-hidden />;
}
