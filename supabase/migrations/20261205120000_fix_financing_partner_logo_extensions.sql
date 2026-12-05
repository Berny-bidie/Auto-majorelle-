update public.financing_partners as partner
set logo_url = corrected.new_url
from (values
  ('bank-al-yousr', '/assets/partners/bank-al-yousr.png', '/assets/partners/bank-al-yousr.jpg'),
  ('sofac', '/assets/partners/sofac.png', '/assets/partners/sofac.jpg'),
  ('wafasalaf', '/assets/partners/wafasalaf.png', '/assets/partners/wafasalaf.jpg'),
  ('salafin', '/assets/partners/salafin.png', '/assets/partners/salafin.jpg'),
  ('maghrebail', '/assets/partners/maghrebail.png', '/assets/partners/maghrebail.jpg'),
  ('vivalis-salaf', '/assets/partners/vivalis.png', '/assets/partners/vivalis.jpg')
) as corrected(slug, old_url, new_url)
where partner.slug = corrected.slug
  and partner.logo_url = corrected.old_url;
