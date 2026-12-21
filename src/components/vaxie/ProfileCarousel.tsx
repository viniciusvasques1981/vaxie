import React, { useEffect, useRef } from 'react';
import { PassportCard } from './PassportCard';
import { PetPassportCard } from './PetPassportCard';
import { useVaxie } from '../../state/vaxieStore';
import type { VaxieProfile } from '../../types/vaxie';

function calcAge(birthDate: string): number {
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return 30;
  return Math.max(0, Math.floor((Date.now() - b.getTime()) / (1000 * 60 * 60 * 24 * 365.25)));
}

const ProfileCard: React.FC<{ profile: VaxieProfile }> = ({ profile }) =>
  profile.species ? (
    <PetPassportCard name={profile.name} birthDate={profile.birthDate} species={profile.species} avatarUrl={profile.avatarUrl} />
  ) : (
    <PassportCard
      name={profile.name}
      age={calcAge(profile.birthDate)}
      birthDate={profile.birthDate}
      country={profile.country}
      documentId={profile.documentId}
      cnsNumber={profile.cnsNumber}
      bloodType={profile.health?.bloodType}
      avatarUrl={profile.avatarUrl}
    />
  );

/**
 * Carteira de cada perfil em um carrossel: deslizar para o lado troca o perfil ativo e o filtro das vacinas.
 * Com um só perfil, mostra o cartão sem carrossel.
 */
export const ProfileCarousel: React.FC = () => {
  const { t, profiles, activeProfile, setActiveProfileId, setProfileFilter } = useVaxie();
  const trackRef = useRef<HTMLDivElement>(null);
  const settle = useRef<number>();
  const index = Math.max(0, profiles.findIndex((p) => p.id === activeProfile.id));

  const slideWidth = () => trackRef.current?.clientWidth ?? 0;
  const mounted = useRef(false);
  const goTo = (i: number, instant = false) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: i * slideWidth(), behavior: instant || reduce ? 'auto' : 'smooth' });
  };

  // O perfil ativo mudou por fora (chips do filtro, folha de perfis): leva o carrossel até ele.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !slideWidth()) return;
    if (Math.round(track.scrollLeft / slideWidth()) !== index) goTo(index, !mounted.current);
    mounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => () => window.clearTimeout(settle.current), []);

  // Ao parar de deslizar, o cartão à vista vira o perfil ativo.
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const w = slideWidth();
      if (!w) return;
      const next = profiles[Math.min(profiles.length - 1, Math.max(0, Math.round((trackRef.current?.scrollLeft ?? 0) / w)))];
      if (next && next.id !== activeProfile.id) {
        setProfileFilter(next.id);
        setActiveProfileId(next.id);
      }
    }, 120);
  };

  if (profiles.length < 2) return <ProfileCard profile={activeProfile} />;

  return (
    <section className="vx-carousel" aria-roledescription="carousel" aria-label={t("Carteiras dos perfis")}>
      <div className="vx-carousel-track" ref={trackRef} onScroll={onScroll} tabIndex={0}>
        {profiles.map((p, i) => (
          <div
            key={p.id}
            className="vx-carousel-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={t("{n} de {total}", { n: i + 1, total: profiles.length })}
          >
            <ProfileCard profile={p} />
          </div>
        ))}
      </div>
      <div className="vx-dots">
        {profiles.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className="vx-dot"
            aria-label={t("Carteira de {name}", { name: p.name })}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  );
};
