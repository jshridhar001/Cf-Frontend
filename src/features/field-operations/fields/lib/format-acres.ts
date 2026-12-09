export function formatAcresNumber(acres: number) {
  return acres.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

export function formatFieldCount(count: number) {
  return count.toLocaleString('en-IN');
}

export function acresLabel(acres: number) {
  return `${formatAcresNumber(acres)} ${acres === 1 ? 'acre' : 'acres'}`;
}

export function fieldsLabel(count: number) {
  return `${formatFieldCount(count)} ${count === 1 ? 'field' : 'fields'}`;
}
