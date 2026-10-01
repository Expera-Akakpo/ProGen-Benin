import React, { useState, useMemo } from 'react';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionTitle } from '../components/common/SectionTitle';
import { FilterBar, FilterOption } from '../components/common/FilterBar';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectStatus } from '../data/projects';
import { useData } from '../context/DataContext';

export const ProjectsPage: React.FC = () => {
  const { projects } = useData();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Status Filter Options
  const statusOptions: FilterOption[] = useMemo(() => [
    { id: 'all', label: 'Tous les statuts', count: projects.length },
    { id: 'en-cours', label: 'En cours', count: projects.filter((p) => p.status === 'en-cours').length },
    { id: 'termine', label: 'Terminés', count: projects.filter((p) => p.status === 'termine').length },
    { id: 'a-venir', label: 'À venir', count: projects.filter((p) => p.status === 'a-venir').length },
  ], [projects]);

  // Category Filter Options
  const categoryOptions: FilterOption[] = useMemo(() => [
    { id: 'all', label: 'Tous les domaines' },
    { id: 'education', label: 'Éducation' },
    { id: 'stem', label: 'STEM' },
    { id: 'numerique', label: 'Numérique' },
    { id: 'entrepreneuriat', label: 'Entrepreneuriat' },
    { id: 'inclusion', label: 'Inclusion' },
    { id: 'communaute', label: 'Communauté' },
  ], []);

  // Combined filtering
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.status === (statusFilter as ProjectStatus);
      const matchCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchStatus && matchCategory;
    });
  }, [projects, statusFilter, categoryFilter]);

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Projets' }]} />

        <div className="mt-4 mb-8">
          <SectionTitle
            kicker="Interventions & Initiatives"
            title="Nos projets et programmes"
            description="ProGen Bénin agit sur trois leviers essentiels : Éduquer – Autonomiser – Transformer. Explorez l'ensemble de nos actions déployées auprès des communautés."
          />

          {/* Double Filter Bar */}
          <div className="mt-6 space-y-3">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                Filtrer par statut :
              </span>
              <FilterBar
                options={statusOptions}
                activeId={statusFilter}
                onChange={setStatusFilter}
                ariaLabel="Filtrer les projets par statut"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                Filtrer par domaine :
              </span>
              <FilterBar
                options={categoryOptions}
                activeId={categoryFilter}
                onChange={setCategoryFilter}
                ariaLabel="Filtrer les projets par domaine"
              />
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div>
            <div className="text-xs text-stone-500 mb-4 font-medium">
              Affichage de {filteredProjects.length} projet{filteredProjects.length > 1 ? 's' : ''}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </div>
        ) : (
          <div className="py-16 text-center bg-[#F7F7F5] border border-[#E5E5E5] rounded-[6px]">
            <p className="text-[#4A4A4A] text-sm">
              Aucun projet ne correspond à cette combinaison de filtres.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              className="mt-3 text-xs font-semibold text-[#1B2A5E] underline"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
