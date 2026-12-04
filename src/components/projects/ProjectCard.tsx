import React from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../../data/projects';
import { StatusBadge } from '../common/StatusBadge';
import { resolveAssetUrl } from '../../assets/images';

interface ProjectCardProps {
  project: Project;
  className?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, className = '' }) => {
  const coverSrc = resolveAssetUrl(project.coverImage);

  return (
    <article
      className={`group relative bg-white border border-[#E5E5E5] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:border-[#1B2A5E]/40 hover:shadow-md ${className}`}
    >
      <Link
        to={`/projets/${project.slug}`}
        className="flex flex-col flex-1 rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B2A5E]"
        aria-label={`Voir le projet ${project.title}`}
      >
        {/* Card Cover Image with 16:9 ratio and rounded top corners */}
        <div className="relative aspect-16/9 w-full bg-[#F2E3C6]/30 overflow-hidden rounded-t-xl border-b border-[#E5E5E5]">
          <img
            src={coverSrc}
            alt={project.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102 rounded-t-xl"
          />
          {/* Status Badge overlay */}
          <div className="absolute top-3 left-3 z-10">
            <StatusBadge status={project.status} />
          </div>
        </div>

        {/* Card Content - Clean & uncluttered without description or zones/cible */}
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            {/* Metadata line */}
            <div className="flex items-center gap-2 text-xs text-[#4A4A4A] mb-2">
              <span className="font-semibold text-[#1B2A5E]">{project.categoryLabel}</span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span>{project.displayDate}</span>
            </div>

            {/* Title */}
            <h3 className="text-base sm:text-lg font-bold text-[#1B2A5E] group-hover:text-[#131F45] leading-snug transition-colors line-clamp-2">
              {project.title}
            </h3>
          </div>

          {/* Action indicator */}
          <div className="mt-4 pt-3 border-t border-[#F0F0F0] flex items-center text-sm font-semibold text-[#1B2A5E] group-hover:translate-x-0.5 transition-transform">
            <span>Voir le projet</span>
            <span className="ml-1 text-base leading-none" aria-hidden="true">
              →
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};
