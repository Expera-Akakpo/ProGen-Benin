import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { StatusBadge } from '../components/common/StatusBadge';
import { ProjectCard } from '../components/projects/ProjectCard';
import { AttachedMediaSection } from '../components/common/AttachedMediaSection';
import { useData } from '../context/DataContext';
import { resolveAssetUrl } from '../assets/images';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { projects } = useData();

  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="py-20 text-center max-w-[1200px] mx-auto px-4">
        <h1 className="text-2xl font-bold text-[#1B2A5E] mb-3">Projet non trouvé</h1>
        <p className="text-sm text-[#4A4A4A] mb-6">
          Le programme que vous recherchez n'existe pas ou a été renommé.
        </p>
        <Link
          to="/projets"
          className="px-5 py-2.5 bg-[#1B2A5E] text-white text-sm font-semibold rounded-[4px]"
        >
          Retour à la liste des projets
        </Link>
      </div>
    );
  }

  // 3 other projects
  const otherProjects = projects.filter((p) => p.slug !== slug).slice(0, 3);
  const paragraphs = project.description.split('\n\n');

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'Projets', to: '/projets' },
            { label: project.title },
          ]}
        />

        <article className="mt-4 max-w-[900px] mx-auto">
          {/* Header metadata */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <StatusBadge status={project.status} />
            <span className="text-xs font-semibold text-[#1B2A5E] uppercase tracking-wider">
              {project.categoryLabel}
            </span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span className="text-xs text-[#4A4A4A]">{project.displayDate}</span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1B2A5E] tracking-tight leading-tight mb-6">
            {project.title}
          </h1>

          {/* Cover image */}
          <div className="rounded-xl overflow-hidden border border-[#E5E5E5] mb-8 bg-[#F7F7F5] shadow-xs">
            <img
              src={resolveAssetUrl(project.coverImage)}
              alt={project.title}
              className="w-full aspect-16/9 object-cover rounded-xl"
            />
          </div>

          {/* Bloc « En bref » (encadré beige) */}
          <div className="p-6 bg-[#F2E3C6] border border-[#d9c49a] rounded-xl mb-8 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#1B2A5E] mb-4 pb-2 border-b border-[#d9c49a]">
              En bref
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-0.5">
                  Zones d'intervention :
                </strong>
                <span className="text-[#1A1A1A]">{project.zones.join(', ')}</span>
              </div>
              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-0.5">
                  Public bénéficiaire :
                </strong>
                <span className="text-[#1A1A1A]">{project.beneficiaries}</span>
              </div>
              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-0.5">
                  Période / Calendrier :
                </strong>
                <span className="text-[#1A1A1A]">{project.displayDate}</span>
              </div>
              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-0.5">
                  Partenaires & Relais :
                </strong>
                <span className="text-[#1A1A1A]">{project.partners.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Description détaillée */}
          <div className="space-y-4 text-base sm:text-lg text-[#1A1A1A] leading-relaxed mb-10">
            <h2 className="text-xl font-bold text-[#1B2A5E] mb-2">Contexte & Présentation</h2>
            {paragraphs.map((para, index) => (
              <p key={index}>{para}</p>
            ))}
          </div>

          {/* Objectifs */}
          {project.objectives && project.objectives.length > 0 && (
            <div className="mb-10 p-6 bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl shadow-xs">
              <h2 className="text-lg font-bold text-[#1B2A5E] mb-4">
                Objectifs visés
              </h2>
              <ul className="space-y-2.5">
                {project.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#1A1A1A]">
                    <span className="text-[#1B2A5E] font-bold select-none leading-tight" aria-hidden="true">
                      ✓
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Résultats / Impact */}
          {project.results && project.results.length > 0 && (
            <div className="mb-10 p-6 bg-white border border-[#E5E5E5] rounded-xl shadow-xs">
              <h2 className="text-lg font-bold text-[#1B2A5E] mb-4">
                Résultats obtenus & Impact direct
              </h2>
              <ul className="space-y-2.5">
                {project.results.map((res, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#1A1A1A]">
                    <span className="text-[#2E7D5B] font-bold select-none leading-tight" aria-hidden="true">
                      ●
                    </span>
                    <span>{res}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Médias & Documents joints */}
          <AttachedMediaSection media={project.media} />

          {/* Encadré « Soutenir ce projet » */}
          <div className="my-10 p-6 sm:p-8 bg-[#1B2A5E] text-white rounded-xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
            <div className="text-left space-y-1">
              <span className="text-xs uppercase tracking-wider text-[#F2E3C6] font-semibold">
                Engagement solidaire
              </span>
              <h3 className="text-xl font-bold text-white">
                Vous souhaitez soutenir cette action spécifique ?
              </h3>
              <p className="text-xs sm:text-sm text-stone-200">
                Vous pouvez affecter votre don financier ou matériel directement au projet « {project.title} ».
              </p>
            </div>
            <Link
              to="/soutenir#faire-un-don"
              className="px-6 py-3 text-sm font-bold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e7d5b1] rounded-xl whitespace-nowrap transition-colors"
            >
              Faire un don pour ce projet
            </Link>
          </div>
        </article>

        {/* Autres projets */}
        {otherProjects.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#E5E5E5]">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1B2A5E] mb-6">
              Autres projets de ProGen Bénin
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherProjects.map((p) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
