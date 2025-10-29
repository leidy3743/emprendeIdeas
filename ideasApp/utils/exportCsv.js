import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function exportIdeasCsv(ideas = []) {
  try {
    const header = 'title,description,image_url,lat,lng,created_at\n';
    const rows = ideas
      .map((i) => {
        const title = (i.title || '').replace(/"/g, '""');
        const desc = (i.description || '').replace(/"/g, '""');
        const img = i.image_url || '';
        const lat = i.lat || '';
        const lng = i.lng || '';
        const created = i.created_at || '';
        return `"${title}","${desc}","${img}","${lat}","${lng}","${created}"`;
      })
      .join('\n');
    const csv = header + rows;
    const path = FileSystem.documentDirectory + 'ideas_export.csv';
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
    await Sharing.shareAsync(path);
  } catch (e) {
    console.error('exportIdeasCsv', e.message || e);
    alert('Error exportando CSV');
  }
}
