import type { Reminder } from '@/types';
import { isInTelegram } from '@/lib/telegram';
import { atLabel, offsetLabel, REMIND_PRESETS } from '@/lib/reminderCore';

interface Props {
  primary?: Reminder;
  values?: Reminder[];
  hasDate: boolean;
  onChange(values: Reminder[]): void;
}

export function AdditionalReminders({ primary, values = [], hasDate, onChange }: Props) {
  if (!isInTelegram()) return null;

  const availableOffsets = REMIND_PRESETS.filter(offset =>
    offset !== (primary && !primary.at ? primary.offset ?? 0 : undefined)
    && !values.some(value => value.offset === offset));
  return <section className="flex flex-col gap-2">
    {values.map((value, index) => <div key={index} className="flex items-center justify-between gap-2 rounded-2xl bg-surface px-4 py-2">
      <span>{value.at ? atLabel(value.at) : offsetLabel(value.offset ?? 0)}</span>
      <button type="button" className="min-h-11 text-blue" onClick={() => onChange(values.filter((_, i) => i !== index))}>Убрать</button>
    </div>)}
    {values.length < 8 && (hasDate
      ? <select aria-label="Добавить напоминание" className="min-h-11 rounded-full bg-surface px-4 text-fg" value="" onChange={event => {
        if (event.target.value) onChange([...values, { offset: Number(event.target.value) }]);
      }}>
        <option value="">＋ Добавить напоминание</option>
        {availableOffsets.map(offset => <option key={offset} value={offset}>{offsetLabel(offset)}</option>)}
      </select>
      : <label className="rounded-2xl bg-surface p-3">
        Добавить напоминание
        <input aria-label="Дата и время напоминания" type="datetime-local" value="" className="block min-h-11 w-full" onChange={event => {
          const at = event.target.value;
          if (at && primary?.at !== at && !values.some(value => value.at === at)) onChange([...values, { at }]);
        }} />
      </label>)}
  </section>;
}
