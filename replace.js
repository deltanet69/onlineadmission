const fs = require('fs');
const files = [
  { p: 'src/app/jacos-admin/layout.tsx', o: '/admin', n: '/jacos-admin' },
  { p: 'src/app/parent-dashboard/student-form/page.tsx', o: "'/parent'", n: "'/parent-dashboard'" },
  { p: 'src/app/parent-dashboard/layout.tsx', o: '/parent', n: '/parent-dashboard' },
  { p: 'src/app/parent-dashboard/page.tsx', o: '/parent', n: '/parent-dashboard' },
  { p: 'src/app/registration/layout.tsx', o: 'href="/parent"', n: 'href="/jacos-login"' }
];
for(let f of files) {
  if (fs.existsSync(f.p)) {
    let c = fs.readFileSync(f.p, 'utf8');
    c = c.split(f.o).join(f.n);
    fs.writeFileSync(f.p, c);
  }
}
