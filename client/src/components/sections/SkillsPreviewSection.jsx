import { Link } from 'react-router-dom';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { getSafeHref } from '../../utils/url';

export function SkillsPreviewSection({ content, skills = [] }) {
  if (!content) return null;

  const grouped = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const categories = Object.entries(grouped).slice(0, 4);
  if (categories.length === 0) return null;

  return (
    <section className="border-y border-outline-variant/60 bg-surface-container-lowest/50">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            {content.eyebrow && (
              <p className="font-mono text-label-sm uppercase tracking-wider text-primary mb-2">
                {content.eyebrow}
              </p>
            )}
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {content.heading}
            </h2>
            {content.subheading && (
              <p className="mt-2 text-body-md text-on-surface-variant">{content.subheading}</p>
            )}
          </div>
          {content.ctaLabel && (
            <Link
              to={getSafeHref(content.ctaUrl, '/skills')}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline shrink-0"
            >
              <span>{content.ctaLabel}</span>
              <Icon name="arrow_forward" size={18} />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map(([category, items]) => (
            <Card key={category} variant="default" className="flex flex-col">
              <h3 className="font-title text-title-md text-on-surface mb-4">{category}</h3>
              <ul className="space-y-2.5 flex-1">
                {items.slice(0, 4).map((skill) => (
                  <li
                    key={`${skill.category}-${skill.name}`}
                    className="flex items-center gap-2.5 text-body-sm text-on-surface-variant"
                  >
                    <Icon name={skill.icon || 'code'} size={17} className="text-primary" />
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
