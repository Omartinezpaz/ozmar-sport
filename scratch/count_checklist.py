
content = open(r'D:\OZMAR-SPORT-DEPORTES\ozmar-sport\progress\checklist.md', encoding='utf-8').read()
completed = content.count('[x]')
total = content.count('[ ]') + completed
print(f"Completed: {completed}")
print(f"Total: {total}")
