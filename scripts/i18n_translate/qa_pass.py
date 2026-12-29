import asyncio, json, os, re, sys, uuid
from emergentintegrations.llm.chat import LlmChat, UserMessage

DIR = "/app/scripts/i18n_translate/"
NAMES = {"pt": "Brazilian Portuguese", "it": "Italian", "pl": "Polish", "nl": "Dutch", "ru": "Russian", "zh": "Simplified Chinese", "ja": "Japanese"}
SEM = asyncio.Semaphore(int(os.environ.get("CONC", "4")))
MODEL = ("gemini", "gemini-3.1-pro-preview")
ph = lambda s: sorted(re.findall(r"\{[^{}]+\}", s))


def parse(text):
    i = text.find("{")
    obj, _ = json.JSONDecoder().raw_decode(text, i)
    return obj


async def check(lang, part, items):
    sysm = (f"You are a native {NAMES[lang]} professional software localisation QA reviewer. The strings belong to Obsidian Cinema, a Windows app for managing a personal movie library "
            "(TMDB metadata, posters, collections, folders, Pro licence). Find ONLY genuine errors: wrong or missing meaning, grammar/agreement mistakes, wrong software terminology, "
            "inconsistent terminology for the same English term across items, mistranslated UI verbs, or text that a native speaker would find clearly wrong or confusing. "
            "Ignore minor stylistic preferences. Placeholders like {n} must stay exactly. 'Binge Clock', 'Obsidian Cinema', 'TMDB', 'Pro' stay in English. "
            "Output ONLY JSON: {\"<id>\": {\"fix\": \"corrected translation\", \"why\": \"short reason in English\"}}. Output {} if nothing is wrong.")
    for attempt in range(5):
        try:
            async with SEM:
                c = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"qa-{lang}-{part}-{uuid.uuid4()}", system_message=sysm).with_model(*MODEL).with_params(max_tokens=30000)
                r = await c.send_message(UserMessage(text=json.dumps(items, ensure_ascii=False)))
            return parse(r)
        except Exception as e:
            print(f"[{lang}-{part}] retry {attempt + 1}: {str(e)[:160]}", flush=True)
            await asyncio.sleep(15 * (attempt + 1))
    return {}


async def run(lang):
    out = json.load(open(f"{DIR}out_{lang}.json"))
    d = out["dict"]
    keys = list(d)
    fixes = {}
    chunks = [keys[i:i + 300] for i in range(0, len(keys), 300)]

    async def one(ci, ch):
        items = [{"id": str(ci * 1000 + j), "en": k, "tr": d[k]} for j, k in enumerate(ch)]
        res = await check(lang, ci, items)
        for j, k in enumerate(ch):
            f = res.get(str(ci * 1000 + j))
            if isinstance(f, dict) and isinstance(f.get("fix"), str) and f["fix"].strip() and ph(f["fix"]) == ph(k) and f["fix"] != d[k]:
                fixes[k] = {"old": d[k], "new": f["fix"], "why": f.get("why", "")}
        print(f"[{lang}] chunk {ci} checked", flush=True)

    await asyncio.gather(*(one(i, c) for i, c in enumerate(chunks)))
    json.dump(fixes, open(f"{DIR}qa_{lang}.json", "w"), ensure_ascii=False, indent=1)
    print(f"[{lang}] QA done: {len(fixes)} fixes", flush=True)


async def main():
    await asyncio.gather(*(run(l) for l in (sys.argv[1:] or NAMES)))
    print("ALL QA DONE", flush=True)

asyncio.run(main())
