-- ============================================================================
-- ETAX CMS — bring homepage intro and tax calculator into All Content
--
-- Uses the existing generic content table. On an existing site, initialize the
-- new editor rows from site_settings so current copy and calculator values are
-- preserved. On a fresh install, seed.sql may already have inserted them.
-- ============================================================================

insert into public.site_settings (id, data)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

update public.site_settings
   set data = coalesce(data, '{}'::jsonb) || jsonb_build_object(
         'managedCollections',
         '["heroSlides","features","services","projects","posts","team","testimonials","steps","offices","stats","partners","homeIntro","taxCalculator"]'::jsonb
       ),
       updated_at = now()
 where id = 1;

insert into public.content (collection, slug, title, data, sort_order, status)
select
  'homeIntro',
  'what-do-we-do',
  coalesce(data ->> 'whatDoTitle', 'Our Mission, Values and Motto'),
  jsonb_build_object(
    'slug', 'what-do-we-do',
    'title', coalesce(data ->> 'whatDoTitle', 'Our Mission, Values and Motto'),
    'whatDoEyebrow', coalesce(data -> 'whatDoEyebrow', to_jsonb('What do we do?'::text)),
    'whatDoTitle', coalesce(data -> 'whatDoTitle', to_jsonb('Our Mission, Values and Motto'::text)),
    'whatDoMotto', coalesce(data -> 'whatDoMotto', to_jsonb('File right. Pay right. Sleep well.'::text)),
    'whatDoText', coalesce(data -> 'whatDoText', to_jsonb('Since 2001, ETAX has stood between Bangladeshi businesses and the anxiety of tax, VAT and audit season. Our chartered accountants and income-tax practitioners translate NBR circulars into plain decisions — so a notice from the tax office becomes a routine letter, not a crisis.'::text)),
    'whatDoImage', coalesce(data -> 'whatDoImage', to_jsonb('/images/about1.jpg'::text)),
    'whatDoImageSecondary', coalesce(data -> 'whatDoImageSecondary', to_jsonb('/images/about2.jpg'::text)),
    'whatDoExperience', coalesce(data -> 'whatDoExperience', to_jsonb('25+'::text)),
    'whatDoExperienceLabel', coalesce(data -> 'whatDoExperienceLabel', to_jsonb('YEARS OF EXPERIENCE'::text)),
    'whatDoPoints', coalesce(data -> 'whatDoPoints', '["Every return reviewed by a senior before filing","Fixed-fee retainers — no surprise bills","One compliance calendar for TIN, VAT, RJSC & licences","Bangla-first explanations, English reporting for HQ"]'::jsonb),
    'whatDoButton', coalesce(data -> 'whatDoButton', to_jsonb('About Us'::text)),
    'whatDoButtonPath', coalesce(data -> 'whatDoButtonPath', to_jsonb('/about'::text))
  ),
  0,
  'published'
from public.site_settings
where id = 1
on conflict (collection, slug) do nothing;

insert into public.content (collection, slug, title, data, sort_order, status)
select
  'taxCalculator',
  'personal-income-tax',
  'Personal Income Tax Calculator',
  jsonb_build_object(
    'slug', 'personal-income-tax',
    'title', 'Personal Income Tax Calculator',
    'taxCategories', coalesce(data -> 'taxCategories', '[{"label":"General","exemption":350000},{"label":"Woman / Senior citizen 65+","exemption":400000},{"label":"Third gender / Person with disability","exemption":475000},{"label":"Gazetted freedom fighter","exemption":500000}]'::jsonb),
    'taxBrackets', coalesce(data -> 'taxBrackets', '[{"label":"Next slab","limit":100000,"rate":5},{"label":"Next slab","limit":300000,"rate":10},{"label":"Next slab","limit":400000,"rate":15},{"label":"Next slab","limit":500000,"rate":20},{"label":"Remaining balance","limit":0,"rate":25}]'::jsonb),
    'taxRebateInvestmentRate', coalesce(data -> 'taxRebateInvestmentRate', '15'::jsonb),
    'taxRebateIncomeRate', coalesce(data -> 'taxRebateIncomeRate', '3'::jsonb),
    'taxRebateCap', coalesce(data -> 'taxRebateCap', '1000000'::jsonb),
    'taxMinimumDhaka', coalesce(data -> 'taxMinimumDhaka', '5000'::jsonb),
    'taxCalculatorNote', coalesce(data -> 'taxCalculatorNote', to_jsonb('Illustrative slabs only. Tax rules change with each Finance Act and minimum tax may apply — book a free consultation for an exact computation.'::text))
  ),
  0,
  'published'
from public.site_settings
where id = 1
on conflict (collection, slug) do nothing;
