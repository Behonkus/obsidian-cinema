import asyncio, json, os, sys, uuid
from emergentintegrations.llm.chat import LlmChat, UserMessage

DIR = "/app/scripts/i18n_translate/"
NAMES = {"pt": "Brazilian Portuguese", "it": "Italian", "pl": "Polish", "nl": "Dutch", "ru": "Russian", "zh": "Simplified Chinese", "ja": "Japanese"}
SEM = asyncio.Semaphore(3)


async def judge(lang, items):
    sysm = (f"You are a native {NAMES[lang]} linguist and senior software localiser for Obsidian Cinema, a Windows movie-library app. In it, 'Collections' is a specific feature "
            "(user-made groups of films) while 'library' is the whole set of the user's movies. For each item you get the English source, translation A (current) and "
            "translation B (a reviewer's proposed fix with their reason). Decide strictly on correctness and natural, standard UI language: answer \"B\" only if A contains a real "
            "error that B fixes without introducing any new error; otherwise answer \"A\". Reviewers are sometimes wrong about grammar, so verify the claim yourself. "
            "Output ONLY JSON: id -> \"A\" or \"B\".")
    for attempt in range(5):
        try:
            async with SEM:
                c = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"judge-{lang}-{uuid.uuid4()}", system_message=sysm).with_model("anthropic", "claude-sonnet-5-5").with_params(max_tokens=8000)
                r = await c.send_message(UserMessage(text=json.dumps(items, ensure_ascii=False)))
            return json.JSONDecoder().raw_decode(r, r.find("{"))[0]
        except Exception as e:
            print(f"[{lang}] judge retry {attempt + 1}: {str(e)[:160]}", flush=True)
            await asyncio.sleep(15 * (attempt + 1))
    return {}


async def run(lang):
    fixes = json.load(open(f"{DIR}qa_{lang}.json"))
    keys = list(fixes)
    verdict = {}
    for b in range(0, len(keys), 60):
        items = [{"id": str(i), "en": k, "A": fixes[k]["old"], "B": fixes[k]["new"], "reason": fixes[k]["why"]} for i, k in enumerate(keys[b:b + 60])]
        res = await judge(lang, items)
        for i, k in enumerate(keys[b:b + 60]):
            verdict[k] = res.get(str(i)) == "B"
    out = json.load(open(f"{DIR}out_{lang}.json"))
    applied = [k for k, ok in verdict.items() if ok]
    for k in applied:
        out["dict"][k] = fixes[k]["new"]
    json.dump(out, open(f"{DIR}out_{lang}.json", "w"), ensure_ascii=False, indent=1)
    json.dump({"applied": applied, "rejected": [k for k, ok in verdict.items() if not ok]}, open(f"{DIR}judge_{lang}.json", "w"), ensure_ascii=False, indent=1)
    print(f"[{lang}] judged {len(keys)}: applied {len(applied)}", flush=True)


async def main():
    await asyncio.gather(*(run(l) for l in (sys.argv[1:] or NAMES)))
    print("ALL JUDGED", flush=True)

asyncio.run(main())
