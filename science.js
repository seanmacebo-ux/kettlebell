// ============================================================
// PAPERS — the evidence library
//
// Every claim used anywhere in this app traces back to something here.
// Each entry: who, where, what they actually found (with the numbers),
// and a link you can open. Where a study is weak, industry-funded, or
// contradicted, that is stated on the card rather than buried.
//
// Self-contained. Own view, own localStorage key, .sci- prefixed CSS.
// app.js and style.css untouched.
// ============================================================

const SCI_KEY = 'kb-sci';
const SCI_DEFAULTS = { v: 1, open: 'kb' };

// grade: 'strong' | 'mixed' | 'weak' | 'against'
const SECTIONS = [
  {
    id: 'kb',
    name: 'Kettlebells',
    blurb: 'What kettlebell training does and does not do. The honest read: strong for strength expression, grip and posterior chain; essentially unevidenced for muscle growth.',
    papers: [
      {
        who: 'Otto, Coburn, Brown & Spiering', yr: 2012, journal: 'J Strength Cond Res 26(5)',
        title: 'Effects of weightlifting vs. kettlebell training on vertical jump, strength, and body composition',
        found: 'The one clean head-to-head. 30 men, 6 weeks. Back squat 1RM rose 13.6% with barbell weightlifting against 4.5% with kettlebells. Neither method changed any anthropometric measure.',
        grade: 'against',
        url: 'https://journals.lww.com/nsca-jscr/fulltext/2012/05000/effects_of_weightlifting_vs__kettlebell_training.4.aspx'
      },
      {
        who: 'Lake & Lauder', yr: 2012, journal: 'J Strength Cond Res 26(8)',
        title: 'Kettlebell swing training improves maximal and explosive strength',
        found: '21 men, 6 weeks of swings. Half-squat 1RM up 9.8%, vertical jump up 19.8%. No significant difference from jump-squat training — note the comparator was light explosive work, not heavy squatting.',
        grade: 'mixed',
        url: 'https://journals.lww.com/nsca-jscr/fulltext/2012/08000/kettlebell_swing_training_improves_maximal_and.28.aspx'
      },
      {
        who: 'Lake & Lauder', yr: 2012, journal: 'J Strength Cond Res 26(12)',
        title: 'Mechanical demands of kettlebell swing exercise',
        found: 'Swing power exceeded back squat and matched jump squat. But peak force was lower than both squats, and every output measure was still climbing at 32 kg, the heaviest bell tested. The study ran out of kettlebell before it found the optimum. That is the load ceiling, measured.',
        grade: 'mixed',
        url: 'https://journals.lww.com/nsca-jscr/fulltext/2012/12000/mechanical_demands_of_kettlebell_swing_exercise.5.aspx'
      },
      {
        who: 'Maulit et al.', yr: 2017, journal: 'Int J Kinesiology & Sports Science 5(1)',
        title: 'Effects of kettlebell swing vs. explosive deadlift training on strength and power',
        found: 'Closest population to a recreational lifter: 31 trained men with a 160 kg baseline deadlift. Both groups gained about 5.6% on deadlift 1RM over 4 weeks with no difference between them. Isometric mid-thigh pull did not move for either.',
        grade: 'mixed',
        url: 'https://journals.aiac.org.au/index.php/IJKSS/article/view/3078'
      },
      {
        who: 'Meigh, Keogh, Schram & Hing', yr: 2019, journal: 'BMC Sports Sci Med Rehabil',
        title: 'Kettlebell training in clinical practice: a scoping review',
        found: 'The most rigorous look at the whole field. 99 publications, only 21 longitudinal. Verdict: effect sizes "typically trivial to small", studies "largely underpowered and generally of low methodological quality", confidence in reported effects "low".',
        grade: 'against',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6719359/'
      },
      {
        who: 'Meigh et al. (BELL trial)', yr: 2022, journal: 'BMC Geriatrics 22:354',
        title: 'Pragmatic controlled trial of hardstyle kettlebell training in older adults',
        found: 'The only positive lean-mass finding anywhere in the kettlebell literature: 0.65 kg appendicular lean mass, grip up 7.1 kg. But it is uncontrolled, in previously inactive 59 to 79 year olds, the population where any loading works. Do not extrapolate it to a trained lifter.',
        grade: 'weak',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9026020/'
      },
      {
        who: 'McGill & Marshall', yr: 2012, journal: 'J Strength Cond Res 26(1)',
        title: 'Kettlebell swing, snatch and bottoms-up carry: back and hip muscle activation and low back loads',
        found: 'Glute activation peaks at 76% MVC. Swing initiation produces 461 N posterior shear at L4/L5 with 3,195 N compression at just 16 kg. Compression is modest but the shear ratio is high and opposite in direction to a barbell lift. McGill reads it both ways: may restore some backs, may be contraindicated for shear-intolerant spines.',
        grade: 'mixed',
        url: 'https://www.backfitpro.com/medical-scientific-articles/2012/%5B63%5DMcGill,S.(2012)Kettlebell-swing-snatch-and-bottoms-up-carry%5BJ.Strength-Condit.Res.%5D.pdf'
      },
      {
        who: 'Santos Junior et al.', yr: 2024, journal: 'Cureus 16(9)',
        title: 'Sex differences in neuromuscular adaptations after 12 weeks of kettlebell swing training',
        found: 'Trained CrossFitters, 12 weeks. Deadlift 1RM up 12.6% in men and 11.7% in women. Notably, the authors measured no hypertrophy outcomes at all.',
        grade: 'mixed',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11524543/'
      }
    ]
  },
  {
    id: 'hyp',
    name: 'How muscle grows',
    blurb: 'Not kettlebell studies, but the principles that decide whether kettlebell work builds anything. This is where the programme design comes from.',
    papers: [
      {
        who: 'Schoenfeld, Grgic, Ogborn & Krieger', yr: 2017, journal: 'J Strength Cond Res 31(12)',
        title: 'Strength and hypertrophy adaptations between low- vs. high-load resistance training',
        found: 'The finding that rescues home training: 21 studies showed hypertrophy is similar between light and heavy loads, but only when sets are taken to momentary failure. Maximal strength still clearly favours heavy load.',
        grade: 'strong',
        url: 'https://journals.lww.com/nsca-jscr/fulltext/2017/12000/strength_and_hypertrophy_adaptations_between_low_.31.aspx'
      },
      {
        who: 'Lasevicius et al.', yr: 2018, journal: 'Eur J Sport Sci 18(6)',
        title: 'Effects of different intensities of resistance training with equated volume load',
        found: 'Volume-matched, within-subject. At 80% 1RM quadriceps grew 19.5% against 8.9% at 20% 1RM. Conclusion: a loading threshold between 20 and 40% of 1RM must be surpassed. Matching volume does not rescue loads below it.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/29564973/'
      },
      {
        who: 'Refalo, Helms, Trexler, Hamilton & Fyfe', yr: 2023, journal: 'Sports Medicine 53(3)',
        title: 'Influence of resistance training proximity-to-failure on hypertrophy',
        found: 'Small overall advantage to training near failure (ES 0.19), but the effect concentrates in low-load conditions. Light and non-failure together is the worst combination for growth, which is exactly what timed circuit work is.',
        grade: 'strong',
        url: 'https://link.springer.com/article/10.1007/s40279-023-01946-6'
      },
      {
        who: 'Schoenfeld, Ogborn & Krieger', yr: 2017, journal: 'J Sports Sci 35(11)',
        title: 'Dose-response relationship between weekly resistance training volume and muscle mass',
        found: 'Roughly 0.37% additional growth per extra weekly set. Critically, this is measured per muscle group per week, not per training day. You can add sets without adding days.',
        grade: 'strong',
        url: 'https://www.semanticscholar.org/paper/Dose-response-relationship-between-weekly-training-Schoenfeld-Ogborn/0d34206f962394983054451cddd8a3b91818f732'
      },
      {
        who: 'Wackerhage, Schoenfeld, Hamilton et al.', yr: 2019, journal: 'J Appl Physiol 126(1)',
        title: 'Stimuli and sensors that initiate skeletal muscle hypertrophy following resistance exercise',
        found: 'Mechanical tension is the primary driver. Acute hormonal spikes do not drive hypertrophy, and metabolite accumulation and cell swelling lack causal evidence, meaning the burn and the heart rate are not the mechanism people assume.',
        grade: 'strong',
        url: 'https://journals.physiology.org/doi/abs/10.1152/japplphysiol.00685.2018'
      },
      {
        who: 'Roberts, Nuckols & Krieger', yr: 2020, journal: 'J Strength Cond Res 34(5)',
        title: 'Sex differences in resistance training: a systematic review and meta-analysis',
        found: 'Men and women show similar effect sizes for hypertrophy and lower-body strength on identical programmes. Women showed a larger effect for relative upper-body strength. The difference is absolute output and starting point, not trainability.',
        grade: 'strong',
        url: 'https://journals.lww.com/nsca-jscr/_layouts/15/oaks.journals/downloadpdf.aspx?an=00124278-202005000-00030'
      }
    ]
  },
  {
    id: 'mob',
    name: 'Stretching & yoga',
    blurb: 'Where to put mobility work so it helps range without costing strength, and what stretching demonstrably does not do.',
    papers: [
      {
        who: 'Warneke & Lohmann', yr: 2024, journal: 'J Sport Health Sci 13(6)',
        title: 'Revisiting the stretch-induced force deficit',
        found: '83 studies, 2,012 participants. Static holds of 60 seconds or more produce a large force deficit (ES -0.84). Under 60 seconds the effect is trivial. This is the one rule worth being strict about: never long-hold a muscle right before loading it.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11336295/'
      },
      {
        who: 'Alizadeh, Daneshjoo, Saeedi, Behm et al.', yr: 2023, journal: 'Sports Medicine 53',
        title: 'Resistance training induces improvements in range of motion',
        found: 'The highest-quality review here: 55 studies, 2,756 participants. Resistance training matched stretching for range (ES 0.08, no difference), and adding stretching on top of lifting added nothing (ES -0.001). Caveat that matters at home: bodyweight training was the only modality that failed to improve range.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9935664/'
      },
      {
        who: 'Warneke et al. (Delphi panel)', yr: 2025, journal: 'J Sport Health Sci',
        title: 'Expert consensus on stretching',
        found: '20 stretching researchers, 80% agreement threshold. Consensus that stretching does NOT meaningfully build muscle, does NOT work as general injury prevention, does NOT improve posture, and does NOT speed post-exercise recovery. It does improve range and reduce stiffness.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/40513717/'
      },
      {
        who: 'Blazevich, Gill, Kvorning et al.', yr: 2018, journal: 'Med Sci Sports Exerc 50(6)',
        title: 'No effect of muscle stretching within a full warm-up on performance',
        found: 'Blinded crossover, 20 athletes. Static holds of 5 and 30 seconds inside a proper warm-up caused zero performance decrement. Also: what athletes expected to help had no relationship to what actually happened.',
        grade: 'strong',
        url: 'https://www.semanticscholar.org/paper/No-Effect-of-Muscle-Stretching-within-a-Full,-on-Blazevich-Gill/1c8a788c10c30058acfac4a10a6cda0b3a9fe3b8'
      },
      {
        who: 'Thomas, Bianco, Paoli & Palma', yr: 2018, journal: 'Int J Sports Med 39(4)',
        title: 'The relation between stretching typology and duration on range of motion',
        found: 'Weekly volume drives flexibility gains: about 5 minutes per week per muscle group, spread across roughly 5 days. Time spent within a single session did not predict gains. Small and frequent beats one long session.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/29506306/'
      },
      {
        who: 'Wiewelhove et al.', yr: 2019, journal: 'Frontiers in Physiology 10:376',
        title: 'A meta-analysis of the effects of foam rolling on performance and recovery',
        found: 'Rolling before training raised flexibility 4.0% with negligible effect on jump or strength, the only modality that adds range acutely at no force cost. Rolling after cut muscle soreness 6.0%. Use a roller, not a stick.',
        grade: 'mixed',
        url: 'https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2019.00376/full'
      },
      {
        who: 'Li, Guo, Li, Xu & Sun', yr: 2023, journal: 'BMC Sports Sci Med Rehabil',
        title: 'Network meta-analysis of warm-up methods',
        found: '35 studies. Dynamic stretching ranked top for both jumping and sprinting; static ranked negative for both. Optimal dynamic warm-up duration is 7 to 10 minutes.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10463540/'
      },
      {
        who: 'Nakamura et al.', yr: 2021, journal: 'IJERPH',
        title: 'Effects of inter-set static stretching on muscle strength and hypertrophy',
        found: 'Stretching during rest periods raised range 4.5% and isometric strength more than control, with no hypertrophy interference in any of four quadriceps regions. Safe to use as a time-saver in dead rest periods, but not a growth tactic.',
        grade: 'mixed',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8038434/'
      }
    ]
  },
  {
    id: 'nut',
    name: 'Nutrition & supps',
    blurb: 'The numbers behind the Fuel tab, and the popular supplements that were tested and found empty.',
    papers: [
      {
        who: 'Morton et al.', yr: 2018, journal: 'Br J Sports Med',
        title: 'Systematic review, meta-analysis and meta-regression of protein supplementation on resistance training',
        found: '49 RCTs, 1,863 people. Protein intake breakpoint at 1.62 g/kg/day, confidence interval up to 2.2. Supplementation added 2.49 kg to 1RM and 0.30 kg fat-free mass. Benefit was larger in already-trained lifters.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/28698222/'
      },
      {
        who: 'Helms et al.', yr: 2023, journal: 'Sports Med Open',
        title: 'Effects of a small vs. large energy surplus on hypertrophy',
        found: 'Maintenance vs +5% vs +15%. Muscle thickness changes were similar across all three. Body-mass change predicted skinfold thickness (R2 0.49) far better than it predicted muscle growth (R2 0.24). Bigger surplus buys fat.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361/'
      },
      {
        who: 'Garthe et al.', yr: 2013, journal: 'Eur J Sport Sci',
        title: 'Effect of nutritional intervention on body composition in elite athletes',
        found: 'The aggressive-surplus group gained 3.9% bodyweight against 1.5%, but fat mass rose 15% against 3%, with no difference in lean mass gained.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/23679146/'
      },
      {
        who: 'Kreider et al.', yr: 2017, journal: 'JISSN 14:18, ISSN Position Stand',
        title: 'Safety and efficacy of creatine supplementation',
        found: 'The most effective legal ergogenic aid available, in the ISSN own wording. 3 to 5 g/day; loading is optional since 3 g/day saturates by day 28. Safe to 30 g/day over 5 years in healthy people.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5469049/'
      },
      {
        who: 'Antonio et al.', yr: 2021, journal: 'JISSN',
        title: 'Common questions and misconceptions about creatine supplementation',
        found: 'Why brand matters: non-German creatine has been measured containing up to 5.4% dicyandiamide, over a thousand times the European limit, plus elevated mercury and lead. Their recommendation is German-sourced product.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7871530/'
      },
      {
        who: 'Moret et al.', yr: 2011, journal: 'Food Chemistry',
        title: 'Levels of creatine, organic contaminants and heavy metals in creatine dietary supplements',
        found: '33 commercial creatine products tested. Roughly half breached European contaminant thresholds for at least one compound; 44% exceeded the creatinine limit.',
        grade: 'strong',
        url: 'https://www.sciencedirect.com/science/article/abs/pii/S0308814610016377'
      },
      {
        who: 'Schoenfeld, Aragon & Krieger', yr: 2013, journal: 'JISSN 10:53',
        title: 'The effect of protein timing on muscle strength and hypertrophy',
        found: 'The anabolic window is dead. The apparent timing effect disappeared entirely once total daily protein intake was controlled for.',
        grade: 'strong',
        url: 'https://www.tandfonline.com/doi/full/10.1186/1550-2783-10-53'
      },
      {
        who: 'Wolfe', yr: 2017, journal: 'JISSN',
        title: 'Branched-chain amino acids and muscle protein synthesis in humans: myth or reality?',
        found: 'BCAAs raised muscle protein synthesis 22% over placebo, roughly half as much as the same dose of whole whey. Without the other essential amino acids the signal has nothing to build with.',
        grade: 'against',
        url: 'https://www.tandfonline.com/doi/full/10.1186/s12970-017-0184-9'
      },
      {
        who: 'Oikawa, Kamal, Webb, McGlory, Baker & Phillips', yr: 2020, journal: 'Am J Clin Nutr 111(3)',
        title: 'Whey protein but not collagen peptides stimulate muscle protein synthesis',
        found: 'Deuterium tracer study. Whey raised muscle protein synthesis; collagen did not, including in the exercised leg. This is the cleanest answer to whether collagen builds muscle. It does not.',
        grade: 'against',
        url: 'https://www.sciencedirect.com/science/article/pii/S0002916522010528'
      },
      {
        who: 'Shaw, Lee-Barthel, Ross, Wang & Baar', yr: 2017, journal: 'Am J Clin Nutr 105(1)',
        title: 'Vitamin C-enriched gelatin supplementation before intermittent activity augments collagen synthesis',
        found: 'What collagen IS for. About 15 g gelatin plus vitamin C taken 30 to 60 minutes BEFORE loading increased collagen content and mechanical properties in engineered ligaments. The timing before load is the entire intervention.',
        grade: 'strong',
        url: 'https://escholarship.org/uc/item/7042n9px'
      },
      {
        who: 'Alcock, Shaw & Burke', yr: 2019, journal: 'Int J Sport Nutr Exerc Metab 29(3)',
        title: 'Bone broth unlikely to provide reliable concentrations of collagen precursors',
        found: 'Broths were significantly lower in glycine, proline and hydroxyproline than a therapeutic collagen dose, and homemade recipes varied enormously. Bone broth cannot reliably deliver these amino acids.',
        grade: 'against',
        url: 'https://journals.humankinetics.com/view/journals/ijsnem/29/3/article-p265.xml'
      },
      {
        who: 'Candow et al.', yr: 2001, journal: 'Eur J Appl Physiol',
        title: 'Effect of glutamine supplementation combined with resistance training',
        found: 'At 0.9 g/kg lean mass, a very high dose, no significant difference from placebo in strength, torque or lean tissue. Not unproven; absent.',
        grade: 'against',
        url: 'https://pubmed.ncbi.nlm.nih.gov/11822473/'
      },
      {
        who: 'Guest et al.', yr: 2021, journal: 'JISSN, ISSN Position Stand',
        title: 'ISSN position stand: caffeine and exercise performance',
        found: '3 to 6 mg/kg about 60 minutes before training. Small but replicated gains in strength, endurance and movement velocity: mean power output up about 2.9%, effect size roughly 0.22.',
        grade: 'strong',
        url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7777221/'
      },
      {
        who: 'Trexler et al.', yr: 2015, journal: 'JISSN, ISSN Position Stand',
        title: 'ISSN position stand: beta-alanine',
        found: 'Median 2.85% improvement, concentrated in efforts lasting 60 to 240 seconds, which is exactly where swing and snatch intervals sit. Increases training volume, but the ISSN notes no additive benefit to strength gains.',
        grade: 'mixed',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4501114/'
      },
      {
        who: 'van Vliet et al.', yr: 2017, journal: 'Am J Clin Nutr',
        title: 'Whole eggs promote greater stimulation of post-exercise muscle protein synthesis than egg whites',
        found: 'Whole eggs beat protein-matched egg whites by about 40%. The food matrix did something the isolated protein did not, which is an argument for whole foods over isolated macros.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/28978542/'
      }
    ]
  },
  {
    id: 'preg',
    name: 'Pregnancy',
    blurb: 'The guidelines and trials behind the Mishka tab. Note how much of what people repeat as hard rules is graded expert opinion by the guidelines themselves.',
    papers: [
      {
        who: 'Mottola, Davenport, Ruchat et al.', yr: 2019, journal: 'Br J Sports Med 52(21)',
        title: '2019 Canadian guideline for physical activity throughout pregnancy',
        found: 'The anchor document. Its highest-graded statement, a strong recommendation on high-quality evidence and the only such rating in the guideline, is that pregnant women should do BOTH aerobic and resistance training, and that yoga and gentle stretching help too. Combined beats aerobic alone.',
        grade: 'strong',
        url: 'https://bjsm.bmj.com/content/52/21/1339'
      },
      {
        who: 'Prevett, Gingerich, Sivak & Davenport', yr: 2025, journal: 'Br J Sports Med 59(16)',
        title: 'Resistance training in pregnancy: systematic review and meta-analysis',
        found: '50 studies, 47,619 participants. Gestational hypertension odds 0.42, gestational diabetes 0.62, perinatal mood disorders 0.48, macrosomia 0.67. No effect in either direction on caesarean, tearing, instrumented delivery, labour duration, birth weight or pelvic floor disorders.',
        grade: 'strong',
        url: 'https://pubmed.ncbi.nlm.nih.gov/40610191/'
      },
      {
        who: 'Prevett, Kimber, Forner, de Vivo & Davenport', yr: 2023, journal: 'Int Urogynecol J 34(2)',
        title: 'Impact of heavy resistance training on pregnancy and postpartum health outcomes',
        found: '679 women lifting at 80% or more of 1RM through pregnancy. Gestational hypertension 3%, pre-eclampsia 3%, gestational diabetes 1%, all below general population rates. Those who maintained training to delivery had fewer complications, not more. Survey design, so it cannot establish safety, but the theorised harms did not appear.',
        grade: 'mixed',
        url: 'https://link.springer.com/article/10.1007/s00192-022-05393-1'
      },
      {
        who: 'Dalhaug, Sanda, Bo, Brown & Haakstad', yr: 2025, journal: 'BMJ Open Sport Exerc Med',
        title: 'Acute effects of a heavy-load resistance protocol and supine exercise on fetal well-being',
        found: 'First study to instrument the fetus during heavy lifting. 48 pregnant athletes at 26 to 35 weeks, 3x8 at about 76% 1RM including supine bench press. Fetal heart rate stayed normal and uterine artery pulsatility decreased, meaning placental perfusion improved rather than worsened.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12406897/'
      },
      {
        who: 'Woodley, Lawrenson, Boyle et al.', yr: 2020, journal: 'Cochrane Database Syst Rev',
        title: 'Pelvic floor muscle training for preventing urinary and faecal incontinence',
        found: '46 trials, 10,832 participants. Antenatal pelvic floor training in continent women cut the odds of becoming incontinent in late pregnancy to 0.38, roughly a 62% risk reduction. The highest-value intervention available, and it is free.',
        grade: 'strong',
        url: 'https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD007471.pub4/full'
      },
      {
        who: 'ACOG', yr: 2020, journal: 'Committee Opinion No. 804',
        title: 'Physical activity and exercise during pregnancy and the postpartum period',
        found: 'Physical activity in pregnancy is "safe and desirable" absent complications. Aerobic AND strength conditioning encouraged. Women who were active before pregnancy can continue vigorous activity during and after.',
        grade: 'strong',
        url: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2020/04/physical-activity-and-exercise-during-pregnancy-and-the-postpartum-period'
      },
      {
        who: 'Barakat et al.', yr: 2023, journal: 'J Clin Med 12(16)',
        title: 'The influence of physical activity during pregnancy on miscarriage',
        found: '13 RCTs, 3,728 women. Miscarriage risk ratio 0.83, not significant. No association between exercise and miscarriage. Limited to low-to-moderate intensity.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10455409/'
      },
      {
        who: 'Selman, Early, Battles et al.', yr: 2022, journal: 'Int J Sports Phys Ther 17(6)',
        title: 'Maximizing recovery in the postpartum period: a timeline through return to sport',
        found: 'The phase tables behind the postpartum mode. Expert synthesis rather than trial evidence, and the authors say the current paradigm may be overly conservative during pregnancy while under-addressing postpartum dysfunction.',
        grade: 'mixed',
        url: 'https://ijspt.org/wp-content/uploads/2022/10/21-Selman.pdf'
      },
      {
        who: 'Christopher, Donnelly, Brockwell, Bo, Davenport et al.', yr: 2024, journal: 'Br J Sports Med 58(6)',
        title: 'Clinical and exercise professional opinion of return-to-running readiness after childbirth',
        found: 'Three-round Delphi, 95 final panellists. Consensus: after a minimum 3-week recovery period, an individualised gradual return can be considered. This loosened the old fixed 12-week framing toward readiness testing.',
        grade: 'mixed',
        url: 'https://pubmed.ncbi.nlm.nih.gov/38148108/'
      },
      {
        who: 'Skaug, Engh & Bo', yr: 2023, journal: 'Med Sci Sports Exerc',
        title: 'Acute effect of heavy weightlifting on the pelvic floor muscles in strength-trained women',
        found: 'Heavy squats and deadlifts at 75 to 85% 1RM produced no change in pelvic floor resting pressure, strength or endurance versus rest. Also found almost no correlation between squat or deadlift 1RM and pelvic floor strength, which is why it needs training separately.',
        grade: 'strong',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11805478/'
      },
      {
        who: 'Davenport, Marchand, Mottola et al.', yr: 2019, journal: 'Br J Sports Med 53(2)',
        title: 'Exercise for the prevention and treatment of low back and pelvic girdle pain during pregnancy',
        found: '32 studies, 52,297 women. Read this one carefully: exercise did NOT reduce the odds of developing pelvic girdle pain, but it did lower pain severity in those who got it.',
        grade: 'mixed',
        url: 'https://pubmed.ncbi.nlm.nih.gov/30337344/'
      },
      {
        who: 'Ravanelli, Casasola, English, Edwards & Jay', yr: 2019, journal: 'Br J Sports Med 53(13)',
        title: 'Heat stress and fetal risk: environmental limits for exercise during pregnancy',
        found: '12 studies, 347 women. No woman exceeded a core temperature of 39.0 degrees, the proposed teratogenic threshold; the highest recorded was 38.9. Heat is one of the few restrictions with genuinely solid evidence, which is why hot yoga is out.',
        grade: 'strong',
        url: 'https://www.immediatecaretraining.ie/Plugin/Papers/assets/pdf/ICT-Heat-stress-and-fetal-risk.pdf'
      },
      {
        who: 'Bo & Nygaard', yr: 2020, journal: 'Sports Medicine 50',
        title: 'Is physical activity good or bad for the female pelvic floor?',
        found: 'The honest state of the field. Two opposing hypotheses: for a well-functioning pelvic floor, general exercise likely trains it; for a compromised one, strenuous exercise may be harmful. Knowledge of weightlifting impact is lacking.',
        grade: 'mixed',
        url: 'https://link.springer.com/content/pdf/10.1007/s40279-019-01243-1.pdf'
      },
      {
        who: 'Goom, Donnelly & Brockwell', yr: 2019, journal: 'Clinical guidance',
        title: 'Returning to running postnatal: guidelines for professionals managing this population',
        found: 'The first guidance of its kind. Return to running considered around 3 months postpartum, gated by capability tests rather than the calendar: 30 minutes walking pain-free, single-leg balance and squat, hopping, all symptom-free.',
        grade: 'mixed',
        url: 'https://www.absolute.physio/wp-content/uploads/2019/09/returning-to-running-postnatal-guidelines.pdf'
      }
    ]
  }
];

const GRADE_LABEL = {
  strong: 'Solid',
  mixed: 'Mixed',
  weak: 'Weak',
  against: 'Cuts against'
};

function sciLoad() {
  try {
    const raw = localStorage.getItem(SCI_KEY);
    if (!raw) return { ...SCI_DEFAULTS };
    return { ...SCI_DEFAULTS, ...JSON.parse(raw), v: 1 };
  } catch (e) {
    return { ...SCI_DEFAULTS };
  }
}

function sciSave(s) {
  try {
    localStorage.setItem(SCI_KEY, JSON.stringify(s));
  } catch (e) {
    /* storage blocked - browsing still works this session */
  }
}

function sciEsc(str) {
  return String(str).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

function paperCard(p) {
  return `
    <article class="sci-paper sci-${p.grade}">
      <div class="sci-paper-top">
        <span class="sci-who">${sciEsc(p.who)} &middot; ${p.yr}</span>
        <span class="sci-grade">${GRADE_LABEL[p.grade] || ''}</span>
      </div>
      <h4 class="sci-title">${sciEsc(p.title)}</h4>
      <span class="sci-journal">${sciEsc(p.journal)}</span>
      <p class="sci-found">${sciEsc(p.found)}</p>
      <a class="sci-link" href="${sciEsc(p.url)}" target="_blank" rel="noopener noreferrer">Read the paper &rarr;</a>
    </article>`;
}

function sciRender(s) {
  const el = document.getElementById('sci-container');
  if (!el) return;

  const total = SECTIONS.reduce((n, sec) => n + sec.papers.length, 0);
  const active = SECTIONS.find(sec => sec.id === s.open) || SECTIONS[0];

  el.innerHTML = `
    <div class="sci-head">
      <h2 class="sci-h2">Papers</h2>
      <p class="sci-sub">${total} studies behind everything in this app. Each card says what the study actually found, with the numbers, and links to the source. Where the evidence is weak or contradicts what the app does, it says so.</p>
    </div>

    <div class="sci-tabs">
      ${SECTIONS.map(sec => `
        <button class="sci-tab ${sec.id === active.id ? 'active' : ''}" data-sec="${sec.id}">
          ${sciEsc(sec.name)} <span>${sec.papers.length}</span>
        </button>`).join('')}
    </div>

    <p class="sci-blurb">${sciEsc(active.blurb)}</p>

    <div class="sci-papers">
      ${active.papers.map(paperCard).join('')}
    </div>

    <p class="sci-foot">
      Grading is mine, not the journals. "Solid" means a meta-analysis, position stand or clinical guideline. "Mixed" means real but limited or contested. "Weak" means underpowered or in a population that does not transfer. "Cuts against" means it argues against something this app or common practice assumes.
    </p>
  `;

  el.querySelectorAll('.sci-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = { ...s, open: btn.dataset.sec };
      sciSave(next);
      sciRender(next);
    });
  });
}

const SCI_CSS = `
#sci-container { display: flex; flex-direction: column; gap: 15px; padding-bottom: 24px; }
.sci-head { display: flex; flex-direction: column; gap: 6px; }
.sci-h2 { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.02em; color: var(--text); }
.sci-sub { font-size: 0.87rem; color: var(--text-dim); line-height: 1.55; max-width: 62ch; }

.sci-tabs { display: flex; flex-wrap: wrap; gap: 7px; }
.sci-tab {
  font-family: var(--font-ui); font-size: 0.78rem; font-weight: 600;
  padding: 8px 12px; border-radius: var(--radius-sm); cursor: pointer;
  background: var(--bg-card-solid); color: var(--text-dim); border: 1px solid var(--border);
  display: inline-flex; align-items: center; gap: 6px;
}
.sci-tab span {
  font-family: var(--font-mono); font-size: 0.65rem; color: var(--text-muted);
  background: var(--bg-input); padding: 1px 5px; border-radius: 4px;
}
.sci-tab.active { background: var(--green-glow); color: var(--green-bright); border-color: var(--green); }
.sci-tab.active span { color: var(--green-bright); background: rgba(0,0,0,0.25); }

.sci-blurb { font-size: 0.85rem; color: var(--text-dim); line-height: 1.6; max-width: 64ch; }

.sci-papers { display: flex; flex-direction: column; gap: 11px; }
.sci-paper {
  position: relative; overflow: hidden;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 16px 18px 16px 21px;
  box-shadow: var(--shadow-card);
  display: flex; flex-direction: column; gap: 6px;
}
.sci-paper::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 4px; }
.sci-strong::before { background: #4ade80; }
.sci-mixed::before { background: var(--green); }
.sci-weak::before { background: var(--text-muted); }
.sci-against::before { background: var(--danger); }

.sci-paper-top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; }
.sci-who { font-size: 0.82rem; font-weight: 650; color: var(--text); }
.sci-grade {
  font-family: var(--font-mono); font-size: 0.58rem; letter-spacing: 0.1em;
  text-transform: uppercase; padding: 2px 7px; border-radius: 4px;
}
.sci-strong .sci-grade { color: #4ade80; background: rgba(74, 222, 128, 0.12); }
.sci-mixed .sci-grade { color: var(--green-bright); background: var(--green-glow); }
.sci-weak .sci-grade { color: var(--text-muted); background: var(--bg-input); }
.sci-against .sci-grade { color: var(--danger); background: rgba(239, 68, 68, 0.12); }

.sci-title { font-size: 0.92rem; font-weight: 600; color: var(--text); line-height: 1.4; }
.sci-journal { font-family: var(--font-mono); font-size: 0.68rem; color: var(--text-muted); }
.sci-found { font-size: 0.84rem; color: var(--text-dim); line-height: 1.6; }
.sci-link {
  font-size: 0.8rem; font-weight: 600; color: var(--green-bright);
  text-decoration: none; margin-top: 2px; align-self: flex-start;
}
.sci-link:hover, .sci-link:focus { text-decoration: underline; }

.sci-foot {
  font-family: var(--font-mono); font-size: 0.65rem; line-height: 1.7;
  color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 14px;
}

@media (max-width: 420px) { .sci-paper { padding: 14px 15px 14px 18px; } }
`;

function sciInjectStyles() {
  if (document.getElementById('sci-styles')) return;
  const tag = document.createElement('style');
  tag.id = 'sci-styles';
  tag.textContent = SCI_CSS;
  document.head.appendChild(tag);
}

function sciInit() {
  if (!document.getElementById('sci-container')) return;
  sciInjectStyles();
  sciRender(sciLoad());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', sciInit);
} else {
  sciInit();
}
