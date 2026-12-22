// Local, consistent 24-unit line icons. No network resources or icon font.
const paths = {
  image: ['M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', 'M3 16l5-5 5 5 3-3 5 5', 'M8 7h.01'],
  'list-tree': ['M4 3v14h5M4 7h5M13 5h7M13 9h5M13 15h7M13 19h5'],
  scan: ['M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M21 16v4a1 1 0 0 1-1 1h-4M8 21H4a1 1 0 0 1-1-1v-4'],
  languages: ['M3 5h12M9 3v2M12 5c-1 6-4 8-8 10M5 8c1 3 3 5 6 6M13 21l4-10 4 10M14.5 17h5'],
  info: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'M12 11v6M12 7h.01'],
  check: ['M5 12l4 4L19 6'],
  'arrow-up-right': ['M7 17 17 7M7 7h10v10'],
  download: ['M12 3v12M7 10l5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4'],
  loader: ['M21 12a9 9 0 1 1-6-8.5'],
  warning: ['M12 3 2 20h20L12 3Z', 'M12 9v5M12 17h.01'],
  error: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'M12 7v6M12 17h.01']
};
export function createIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [key, value] of Object.entries({viewBox:'0 0 24 24',width:'16',height:'16',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'icon'})) svg.setAttribute(key,value);
  for (const d of paths[name] || paths.info) {
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d);svg.append(path);
  }
  return svg;
}
