import sys

filepath = r'd:\OZMAR-SPORT-DEPORTES\ozmar-sport\frontend\src\app\[locale]\dashboard\picks\page.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

replacements = [
    ('text-slate-950 tracking-tighter', 'text-white tracking-tighter'),
    ('border-b-4 border-slate-100', 'border-b border-white/10'),
    ('border-2 border-slate-950 h-14 rounded-xl px-6 hover:bg-slate-50 font-black uppercase text-[10px] tracking-widest', 'border border-white/10 h-14 rounded-xl px-6 hover:bg-white/5 font-black uppercase text-[10px] tracking-widest text-white'),
    ('bg-slate-50 rounded-[2rem] animate-pulse border-4 border-slate-100', 'bg-white/5 rounded-[2rem] animate-pulse border border-white/10'),
    ('p-6 bg-slate-50 w-24', 'p-6 bg-white/5 w-24'),
    ('text-slate-950\\">No hay', 'text-white\\">No hay'),
    ('border-4 border-slate-950 flex flex-col md:flex-row', 'border border-white/10 flex flex-col md:flex-row'),
    ('border-4 border-slate-950 flex items-center justify-center animate', 'border border-white/20 flex items-center justify-center animate'),
]

for old, new in replacements:
    content = content.replace(old, new)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

print('Done')
