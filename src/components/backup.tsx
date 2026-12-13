import FileDown from "lucide-react-native/icons/file-down";
import FileUp from "lucide-react-native/icons/file-up";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import colors from "@/theme/colors.json";
import { exportFile, importFile } from "@/training/backup-file";
import { createBackup, readBackup } from "@/training/progress";
import { useTraining } from "@/training/provider";
import { ConfirmAction } from "./confirm-action";

export function Backup() {
  const { progress, program, saving, save } = useTraining();
  const [busy, setBusy] = useState(false);
  const [copy, setCopy] = useState<ReturnType<typeof readBackup>>();
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const disabled = saving || busy;

  async function download() {
    setBusy(true);
    setNotice(undefined);
    try {
      const now = new Date();
      const name = `Initium-${now.toISOString().replace(/[:.]/g, "-")}.json`;
      if (await exportFile(name, createBackup(progress, program, now.getTime()))) {
        setNotice({ text: Platform.OS === "web" ? "Descarga iniciada." : "Copia guardada en la carpeta elegida." });
      }
    } catch {
      setNotice({ text: "No se pudo guardar la copia. Probá con otra carpeta.", error: true });
    } finally {
      setBusy(false);
    }
  }

  async function choose() {
    setBusy(true);
    setNotice(undefined);
    try {
      const raw = await importFile();
      if (raw !== null) setCopy(readBackup(raw, program));
    } catch {
      setNotice({ text: `No se pudo leer la copia. Elegí un archivo de Initium para ${program.name}. Tus datos siguen intactos.`, error: true });
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    if (!copy) return;
    const ok = await save(copy.progress);
    setCopy(undefined);
    setNotice(ok ? { text: "Copia restaurada. Ya podés volver a Inicio." }
      : { text: "No se pudo restaurar la copia. Volvé a intentar.", error: true });
  }

  return (
    <View className="mt-6 gap-3">
      <Text accessibilityRole="header" className="text-caption font-bold tracking-widest text-accent">COPIA DE SEGURIDAD</Text>
      <Text className="text-label text-muted">
        Guardá el historial, la sesión actual, las notas y los ajustes en un archivo JSON. Elegí una carpeta privada porque el archivo incluye tus datos sin cifrar.
      </Text>
      <View className="flex-row gap-3">
        <Pressable accessibilityRole="button" accessibilityLabel="Exportar copia" disabled={disabled} onPress={download}
          className="min-h-touch flex-1 flex-row items-center justify-center gap-2 rounded-control bg-raised px-2 active:opacity-60">
          <FileDown color={colors.accent} size={19} />
          <Text className="shrink text-label font-semibold text-ink">Exportar</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Importar copia" disabled={disabled} onPress={choose}
          className="min-h-touch flex-1 flex-row items-center justify-center gap-2 rounded-control bg-raised px-2 active:opacity-60">
          <FileUp color={colors.ink} size={19} />
          <Text className="shrink text-label font-semibold text-ink">Importar</Text>
        </Pressable>
      </View>
      {notice && <Text accessibilityLiveRegion="polite" className={notice.error ? "text-label text-danger" : "text-label text-accent"}>{notice.text}</Text>}
      {copy && (
        <ConfirmAction title="¿Restaurar esta copia?"
          detail={`${program.name} · ${new Date(copy.exportedAt).toLocaleString("es-AR")}\nCiclo ${copy.progress.cycle ?? 1} · Registros en historial: ${copy.progress.history.length}${copy.progress.active ? " · Sesión en curso" : ""}`}
          message="Esta copia va a reemplazar todo tu progreso local, incluidas las notas, las preferencias y cualquier entrenamiento en curso. Si querés conservar tus datos actuales, exportalos primero."
          confirm="Restaurar" saving={saving} onCancel={() => setCopy(undefined)} onConfirm={apply} />
      )}
    </View>
  );
}
