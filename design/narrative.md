# Narrative draft

Not served. A working draft for the case study and the homepage hero. Lines marked **[check]** need a fact from Nathan.

## The thesis

AI made building software cheap. It didn't make owning it cheap. For a security person, that changes the build-or-buy question, but it doesn't settle it.

## The why (draft, first person, edit freely)

> Every SaaS tool I adopt is a trade: I get something working today, and in return my data lives in someone else's cloud, I trust their security team as much as my own, and my lab grows one more login and integration. For years that was the right trade, because the alternative was writing and maintaining software I didn't have time for.
>
> Coding agents changed the price of the alternative. A small, single-purpose tool that would have taken me a month of evenings now takes a weekend. So I ran an experiment on my own lab: when I hit a problem, could I build the fix myself without taking on more risk than a SaaS product would have handed me? And when was buying still the better answer?
>
> Ten tools later, the honest answer is "sometimes". Here's how I decided, what it cost, and where I'd still buy.

## Audience

Security peers. They'll ask: why not just buy it, who patches this, what does the agent have access to, and what's your blast radius. The page should answer those before they're asked, without being defensive.

## Outline

### 1. Hero
The thesis plus the why, compressed to two sentences. Keep the facts strip: 10 tools, 0 inbound ports, and a single "built with Claude Code under the same controls" line. The commit stats move down to section 5.

### 2. The rules (threat model)
What's protected (my data, my network, my credentials), from whom (opportunistic internet scanning, a compromised vendor, a bad dependency, an agent following a bad instruction), and the four rules as they are now. These rules are also the test every SaaS product had to pass.

### 3. Build or buy: the test
The core of the discussion. Five questions I asked of each problem:

1. **What does it touch?** If it holds credentials, private data or a path into the network, the vendor's breach becomes my breach. That pushes towards build or self-host.
2. **Does it need a way in?** Anything that needs an inbound port or a webhook from outside fails rule 2, whoever wrote it.
3. **Is the problem mine or everyone's?** Common problems (identity, TLS, the edge, source control) have mature products with security teams bigger than me. Buy those. Odd-shaped problems that only exist because of my particular stack are where building wins.
4. **What does it cost to own?** Patching, dependencies, on-call when it breaks, and a bus factor of one. The agent cuts the cost of writing; it barely touches this one.
5. **What breaks if it's wrong?** A paste tool failing is an annoyance. An edge proxy failing is an incident. The bigger the blast radius, the higher the bar to build it.

Then a table: **bought, self-hosted, built.**

| Need | Choice | Why |
|---|---|---|
| Public edge, TLS, SSO | **Bought:** Pangolin Cloud | Hardest thing to run well, highest blast radius. The tunnel dials out, so it still meets rule 2. |
| The model | **Bought:** Claude | Can't self-host it. It gets only the repo the session is working on. |
| Source control, CI | **Bought:** GitHub, Actions | Commodity, mature, and the security gates run there. |
| Issue tracking | **Bought:** Linear | Low sensitivity. Polled from inside rather than through webhooks. |
| Identity provider | **Self-hosted OSS:** Authentik **[check: self-hosted?]** | Too critical to write yourself, too central to hand over. |
| Container management | **Self-hosted OSS:** Arcane | Mature, and it fits. |
| Uptime monitoring | **Tried OSS, then built:** Uptime Kuma → Vigil | Every monitor added by hand, and twenty alerts per outage. |
| The other nine | **Built** | See section 4. |

The point for peers: building was the exception, and it was only worth it where the problem was mine and the risk stayed small.

### 4. Ten gaps
The existing cards, with `need` rewritten as "the gap, and what I tried first". **[check: alternatives per app, list below]**

### 5. What AI changed, and what it didn't
- **Changed:** the cost of writing. Ten tools in 58 days, one person. Numbers as a side note: commits, Claude share, PRs.
- **Didn't change:** the cost of review, ownership and judgment. The median merge time of 59 minutes is presented as a risk, not a boast.
- **The agent is a new vendor.** It gets the same scrutiny as a SaaS product: its own box, scoped token, expiring keys, no path to main. This is where the current "agent follows the rules too" content lives.
- The split of who does what (me, Claude Code, automation) stays as one compact block.

### 6. What building cost me
This replaces "What went wrong" and reads as tradeoffs, not apology:
- **I'm the vendor now.** Ten apps to patch, and nobody else on call.
- **Speed outran review.** Leaked screenshots, merges before their fixes landed. Fixed, but the old images are still in git history.
- **Outputs aren't just code.** Screenshots, READMEs and logos leaked or drifted more than the code did.
- Then the top of the known-gaps backlog (from analysis.html), ranked, with a fix for each.

### 7. When I'd build, when I'd buy
Takeaways for peers, roughly five lines:
- Buy commodity, high-blast-radius infrastructure. Self-host it if it's too central to hand over.
- Build small, odd-shaped tools where the vendor option means handing over data or opening a port.
- Count ownership, not just writing. Agents make the first version cheap; the hundredth patch is still yours.
- Treat the agent like a vendor with commit access: sandbox, scope, review.
- Put gates where reviewers get tired.

## Alternatives to confirm per app [check]

What did you actually look at? My guesses, to correct or delete:

- Lanthorn: Adminer, pgAdmin, CloudBeaver?
- Atrium: Homepage, Homarr, Dashy?
- Debrief: Otter, Fireflies, Granola (a bot in the call or cloud audio)?
- Orbital: Claude Code on the web, Codespaces, a laptop left open?
- Traffic Viewer: Pangolin's own dashboard, GoAccess, Grafana and Loki?
- Helm: OliveTin, Webmin, Cockpit? (the summary already names OliveTin and Webmin)
- Saga: PrivateBin, Pairdrop, Send?
- Wharf: each registry's own UI, Harbor?
- Coffer: Vaultwarden or Bitwarden Send, Infisical, 1Password?
- Vigil: Uptime Kuma (confirmed in the copy), Gatus?
