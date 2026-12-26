// Compares translation rules on made-up everyday dialogue with the real free AI. The second set (SET=2) must share no phrases with the rules, so that it is a fair test.
// usage: node test/quality.mjs <prompts file> <out.json> <model> <lang codes...>
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { accept, nameOf } from '../extension/langs.js';
const [pf, out, model, ...langs] = process.argv.slice(2), P = await import(pathToFileURL(path.resolve(pf)));
const ONE = `Get a load of the new boss.
He's young, he's really handsome.
And he's hot. Smoking hot.
Calm down. He's married.
So? I'm just looking.
You're impossible, you know that?
Guilty as charged.
Did you land the account or not?
We nailed it. They signed this morning.
Shut up! That's huge!
Drinks are on me tonight.
I can't. I'm meeting my mother.
Oh, come on. Take a rain check.
She'll kill me if I bail again.
Fine. Break a leg.
Excuse me, sir. Is this seat taken?
No, please. Go ahead.
I'm Nora. I run the bakery downstairs.
So you're the reason I gained ten pounds.
I'll take that as a compliment.
You should. Your croissants are to die for.
Are you flirting with me?
Is it working?
A little.
My ex used to say that. Turned out he was seeing someone else.
Ouch. What a jerk.
Yeah, well. I dodged a bullet.
Dad, stop it. You're embarrassing me.
I'm your father. It's my job.
Grandma's in the hospital. She had a stroke.
What? When? Is she okay?
They're running tests. Hang in there, sweetheart.
I should have been there for her.
Don't beat yourself up.
Get out of my house before I call the cops.
You wouldn't dare.
Try me.
You owe me fifty grand, pal. Time's up.
Give me till Friday. I swear I'll have it.
You're lucky I'm in a good mood.`, TWO = `She's a knockout. Look at that dress.
He's a catch, but he's full of himself.
Don't look now, he's checking you out.
In your dreams.
I've got butterflies in my stomach.
You clean up nice.
What's eating you today?
I got cold feet, that's all.
You stood me up last night.
My phone died. Cross my heart.
Save it. I'm fed up.
Cut me some slack, will you?
You blew it, man. Big time.
She dumped me over a text.
That's a low blow.
Let's split the bill.
It costs an arm and a leg.
Two hundred bucks for a haircut?
Suit yourself.
I'm broke until payday.
Keep an eye on him.
The deal fell through.
Someone ratted us out.
I'll cover for you, but you owe me one.
My boss is on my back all day.
He got fired for goofing around.
She's expecting. Due in March.
No way! Congratulations!
Knock it off, you two.
He passed away last winter.
I'm sorry for your loss.
Spit it out already.
I'm pulling your leg.
You had me going there.
Hands where I can see them!
Drop the gun or she dies.
We're sitting ducks out here.
Cover me. I'm going in.
He's still breathing. Stay with me!
We made it. I can't believe we made it.`, LINES = (process.env.SET === '2' ? TWO : ONE).split('\n');
const URL_ = 'https://ai-gateway.kilo.ai/api/v1/chat/completions', res = {};
await Promise.all(langs.map(async code => {
  const lang = nameOf(code), lines = LINES.map((x, i) => [i, x]), got = {}; let ms = 0;
  for (const part of [lines.slice(0, 20), lines.slice(20)]) {
    const t0 = Date.now(), before = lines.slice(Math.max(0, part[0][0] - 8), part[0][0]).map(([n, x]) => x + (got[n] ? ' = ' + got[n] : ''));
    const r = await fetch(URL_, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(80000), body: JSON.stringify({ model, temperature: 0.2, messages: [{ role: 'system', content: P.rules(lang, code) }, { role: 'user', content: P.batchText({ title: 'Office comedy', names: {}, before, lines: part }) }] }) }).catch(e => ({ ok: false, status: e.message }));
    if (!r.ok) { console.log(code, 'failed', r.status, r.text ? (await r.text()).slice(0, 150) : ''); continue; }
    const j = await r.json(); Object.assign(got, accept(j.choices?.[0]?.message?.content || '', part, code, true)); ms += Date.now() - t0;
  }
  res[code] = got; console.log(code, Object.keys(got).length + '/40', Math.round(ms / 1000) + 's');
}));
fs.writeFileSync(out, JSON.stringify(res, null, 1));
