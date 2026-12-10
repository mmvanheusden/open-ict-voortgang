<script lang="ts">
  import {
    app,
    addSkillRound,
    removeSkillRound,
    setHideDone,
    showToast
  } from "#lib/store.svelte.js";
  import {
    SKILLS,
    SKILL_GROUPS,
    groupSummary,
    isSkillDone,
    levelBlurb,
    levelLabel,
    roundLabel,
    roundStats,
    shortLevel,
    skillLevel,
    skillRounds,
    skillsResult
  } from "#lib/model.js";
  import LevelTrack from "../LevelTrack.svelte";
  import RuleBar from "../RuleBar.svelte";
  import RoundLevelSheet from "../sheets/RoundLevelSheet.svelte";
  import RoundNoteSheet from "../sheets/RoundNoteSheet.svelte";

  let expandedSkill = $state("");
  let levelSheet = $state<{ code: string; index: number } | null>(null);
  let noteSheet = $state<{ code: string; index: number } | null>(null);

  const result = $derived(skillsResult(app.state));
  const stats = $derived(roundStats(app.state));
  const groups = $derived(
    SKILL_GROUPS.map((group) => ({
      ...group,
      members: SKILLS.filter((skill) =>
        skill.group === group.id && (!app.state.hideDone || !isSkillDone(app.state, skill.code))
      ),
      summary: groupSummary(app.state, group.id)
    })).filter((group) => group.members.length)
  );
</script>

<RuleBar trackId="skills" />

<div class="list-head">
  <p>{stats.done}/{stats.total} rondes ingevuld</p>
  <button class="switch-button" aria-pressed={app.state.hideDone} onclick={() => setHideDone(!app.state.hideDone)}>
    <span>verberg klaar</span>
    <span class={["switch", { on: app.state.hideDone }]}><i></i></span>
  </button>
</div>

{#if !groups.length}
  <p class="empty">Alles is klaar en verborgen.</p>
{/if}

{#each groups as group (group.id)}
  <section class="group group-{group.id}">
    <header class="group-head">
      <span class="group-dot" aria-hidden="true"></span>
      <span class="group-copy">
        <strong>{group.label}</strong>
        <span>{group.note}</span>
      </span>
      <span class="group-count">{group.summary.counting}/{group.summary.total}</span>
    </header>

    {#each group.members as skill (skill.code)}
      {@const level = skillLevel(app.state, skill.code)}
      {@const rounds = skillRounds(app.state, skill.code)}
      {@const countsFor = result ? result.assigned[skill.code] : undefined}
      {@const filled = rounds.filter((round) => round.level).length}
      {@const expanded = expandedSkill === skill.code}
      <article class={["row skill", { open: expanded, counts: countsFor !== undefined }]}>
        <button class="row-main" aria-expanded={expanded} onclick={() => (expandedSkill = expanded ? "" : skill.code)}>
          <span class="code">{skill.code}</span>
          <span class="row-copy">
            <strong>{skill.name}</strong>
            <span>
              {countsFor === undefined
                ? level === null ? "Nog geen niveau" : "Behaald: " + levelLabel(level)
                : "Telt mee voor " + levelLabel(countsFor).toLowerCase()}
            </span>
          </span>
          <LevelTrack {level} />
          <span class="row-level">{level === null ? "–" : shortLevel(level)}</span>
        </button>

        {#if expanded}
          <div class="rounds">
            {#each rounds as round, index (index)}
              {@const roundValue = Number(round.level || 0)}
              <div class={["round", { done: roundValue }]}>
                <button class="round-main" onclick={() => (levelSheet = { code: skill.code, index })}>
                  <span class="row-copy">
                    <strong>{roundLabel(index)}</strong>
                    <span>{roundValue ? levelLabel(roundValue) + " · " + levelBlurb(roundValue) : "Tik om een niveau te kiezen"}</span>
                  </span>
                  <span class={["badge", { empty: !roundValue }]}>{roundValue ? shortLevel(roundValue) : "Kies"}</span>
                </button>
                <div class="round-foot">
                  <button class={["note-button", { filled: Boolean(round.note) }]} onclick={() => (noteSheet = { code: skill.code, index })}>
                    {round.note || "Bewijs of project toevoegen"}
                  </button>
                  {#if index > 1}
                    <button
                      class="delete-button"
                      aria-label="Ronde verwijderen"
                      onclick={() => {
                        removeSkillRound(skill.code, index);
                        showToast("Ronde verwijderd");
                      }}
                    >×</button>
                  {/if}
                </div>
              </div>
            {/each}
            <div class="round-actions">
              <button
                class="ghost-button"
                onclick={() => {
                  addSkillRound(skill.code);
                  showToast("Ronde toegevoegd");
                }}
              >+ ronde toevoegen</button>
              <span class="round-meta">{filled}/{rounds.length} ingevuld</span>
            </div>
          </div>
        {/if}
      </article>
    {/each}
  </section>
{/each}

{#if levelSheet}
  <RoundLevelSheet code={levelSheet.code} index={levelSheet.index} onclose={() => (levelSheet = null)} />
{/if}
{#if noteSheet}
  <RoundNoteSheet code={noteSheet.code} index={noteSheet.index} onclose={() => (noteSheet = null)} />
{/if}
