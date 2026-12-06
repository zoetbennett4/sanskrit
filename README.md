# Sanskrit

Public study site at https://zoetbennett4.github.io/sanskrit/.

Sandhi rules, full noun and verb paradigms, checkbox parsing, root-to-passive formation, compounds, and Nala verses 1–7 with images from the original print. The layout keeps headings and controls compact, including short windows.

This is a buildless static site. Serve this directory with any static server. Run `npm test` for the practice engine and progress-transfer checks. Progress and translation drafts stay in the browser; the old addresses forward here.

Noto fonts are distributed under fonts/LICENSE.txt.

Passive formation is limited to the 25 root examples and 14 rules in W6 C1 (11-4), pp. 3–4. Practice always starts from a root and asks for the passive stem; IDs for retained cards remain unchanged.

Paradigms includes Whole paradigms, Random practice, and Charts. Charts displays the complete noun and verb tables from the same paradigm data, including accepted alternative forms, with its own filters for browsing without changing practice settings or progress.

Sandhi cards use short sound-change statements and plain wording for the conditions, following the professor’s summarized handout. All 55 existing card IDs are retained. Longer restrictions appear beneath the answer; no word examples are added.

Noun reference charts follow the exam-sheet stem classes and genders, with a-stems first and ṛ models last. All patterns shows 14 distinct models, including svasṛ’s separate sister-type pattern (Perry §203). Repeated agent and kinship lexemes remain individually available from the Stem menu. Noun type and stem/gender labels make short i versus long ī explicit in Charts, Whole paradigms, and noun parsing.

Verb paradigms cover all 15 roots in active, middle, and passive across the four course systems (present, imperfect, imperative, optative): 180 verb charts shared by Charts, whole-paradigm practice, and parsing. Thirteen roots use thematic active/middle models; kṛ (VIII) and bandh (IX) use separately verified complete tables, following Whitney §§714, 717–725, 730. Passive stems remain separate, including naya-/nīya-, iccha-/iṣya-, and coraya-/corya-. Rare or restricted active/middle variants are labelled. Root-to-passive formation remains limited to the original handout; retained card IDs and forms are unchanged.

Charts → Verbs → Endings only compares suffixes without a root. Choose a-stems or classes VIII–IX; voice and tense/mood filters apply independently of the saved full-form root selection. Thematic endings include the stem vowel, and optative/imperative endings include mood markers; the imperfect augment is omitted. Passive always uses thematic ya-stem middle endings. The special VIII/IX active imperative 2sg is labelled separately. These are reference tables, not new practice cards.

All 75 compound cards now include model grammatical expansions (vigrahas) on the answer, in Classify/Build feedback, and in the reference table. The two sakhījana analyses have separate expansions. Types, source-card IDs, and progress remain unchanged. Expansions are model answers added for practice, following the handouts’ meanings and classifications. Words are separated before external sandhi, with final s retained; a trailing hyphen marks an uninflected headword. Possessive expansions use a suitable relative clause, including feminine agreement in Damayantī descriptions and the instrumental yayā for prāptayauvana.

Reference checks: Whitney, Sanskrit Grammar, §§698–714 and 717–725 (https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX), for VIII/IX endings; Lanman, Sanskrit Reader, vocabulary s.v. sabhārya, for accompaniment; Monier-Williams s.v. pramadā-vana for the pleasure-grove of the palace women.

Endings-only reference charts pair Active with a single Middle / passive table for each system. Identical suffixes appear once; class VIII–IX middle suffixes and thematic passive suffixes are shown in that order where they differ. The endings voice filter is independent of the full-form filter.

Whole paradigms also has a Full forms / Endings only display selector for nouns and verbs. Noun suffixes retain the stem vowel and its alternations, with the omitted lexical base shown above the table. Verb suffixes follow the endings reference conventions, including the VIII/IX imperative exception. A leading hyphen is optional; 0 or ∅ marks a zero ending. Ending practice uses separate deck and attempt IDs, so switching modes preserves full-form practice and the existing Try again action.

Parse forms has an “Add another parsing” checkbox and separate feature blocks for additional readings. Extra blocks can be added or removed; collapsing them preserves their draft selections for reopening. The checker compares complete feature combinations, so readings with different cases/numbers or persons/moods/voices remain distinct. Compatible syncretic cases can still share one block. Blank extra blocks must be completed or removed. Existing question IDs, learned-card progress, and saved initial selections are retained.

Noun scope audited against the professor’s “Fall Q final 2026 -- what you’re responsible for”, p. 1, and the supplied reference grammar. Core models:

| Exam class | Models |
| --- | --- |
| a: masculine, neuter | deva, phala |
| i: masculine, neuter, feminine | agni, vāri, mati |
| u: masculine, neuter, feminine | bhānu, madhu, dhenu |
| ā: feminine | senā |
| ī: feminine | nadī (Perry §183) |
| ṛ: agent and kinship | kartṛ; pitṛ, mātṛ; svasṛ exception (§§202–204, 208) |

The full nadī table remains shared by charts, whole-form and endings practice, and parsing; all 24 cells were rechecked against Perry §183. Source-excluded root nouns in long vowels, polysyllabic feminines in ū, go (“cow”), nau (“ship”), and §§212–214 are not added. Existing model/card IDs, answers, progress, verb tables, and parsing behavior are retained.

Noun practice now tests morphology with gender supplied. In Random practice → Nouns, Produce forms (the default noun exercise) gives a stem, gender, case and number and asks for one inflected form; Ending only is also available. Default production uses the 14 distinct reference models (336 case/number prompts); any additional course stem, including bhrātṛ, can be selected individually. Full-form and ending-production progress use separate deck keys.

Parse forms supplies the noun’s gender and asks for case and number, with separate parsing blocks for syncretism. The gender checkbox is removed from these contextual noun questions; verb parsing retains person, number, tense/mood and voice. Existing parse question IDs and learned-card progress are preserved.

Kinship check (Perry §§203, 208): bhrātṛ follows pitṛ throughout, including pitaram → bhrātaram. svasṛ uses the agent-type long ār in strong forms (svasāram, svasārau), unlike ordinary feminine kinship mātṛ (mātaram, mātarau); its accusative plural is svasṝs.

Compound review: compared all 75 cards with Compounds.pdf and Compounds Nala exx..pdf. Cleaned clipped English glosses and expanded abbreviated names. naraśārdūla stays karmadhāraya, with the comparison naras śārdūlas iva (a man like a tiger); the formation guide now explicitly includes comparisons. The unsandhied model follows the pattern in Aṣṭādhyāyī 2.1.56 and Sāhitya-kaumudī 10.13 (https://www.wisdomlib.org/hinduism/book/sahitya-kaumudi-by-baladeva-vidyabhushana/d/doc1209925.html). satkāra has a nominal expansion (satas karaṇam, doing of good), and anavadya has an inflected adjective (na avadyam). Model vigrahas are distinguished from the professor’s classifications. Card IDs, accepted types, and saved progress are unchanged.
