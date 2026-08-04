import {QrCode, ChevronRight} from 'lucide-react';
import {requireUser} from '@/lib/auth';
import {getSettings} from '@/lib/queries';
import AdminShell from '@/components/admin/admin-shell';
import {card} from '@/components/admin/ui';
import SettingsForm from './settings-form';

export default async function AjustesPage() {
  await requireUser();
  const settings = await getSettings();
  return (
    <AdminShell title="Ajustes">
      <SettingsForm settings={settings} />

      {/* Los QR viven en su propia pantalla (se generan en el navegador); aquí
          solo el acceso, que es donde se buscan. */}
      <a href="/admin/qr" className={`${card} mt-6 flex items-center gap-4 transition hover:border-brand`}>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-deep">
          <QrCode className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-base font-bold text-ink">Códigos QR de las cartas</span>
          <span className="block text-sm text-ink-3">
            Uno por carta y otro que lleva a las cuatro. Descarga en PNG para el día a día o en SVG para la imprenta.
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-3" />
      </a>
    </AdminShell>
  );
}
