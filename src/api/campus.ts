export const campusChoices = ['旗山校区', '铜盘校区', '怡山校区'];
export function validCampus(value: unknown): string {
  return typeof value === 'string' && campusChoices.includes(value) ? value : '';
}
