import Picture from './Picture.jsx';
import { siteConfig, locationFull, withBase } from '../data/siteConfig.js';

const AREAS = ['Ceilings & lighting', 'Wall finishing', 'Prayer rooms', 'Landscaping', 'Art & murals'];

export default function About() {
  const { profilePhoto } = siteConfig;
  return (
    <section className="about section" id="about" tabIndex={-1} aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__visual">
          <figure className="about__portrait" data-reveal="clip">
            <picture>
              {profilePhoto.webp && <source type="image/webp" srcSet={withBase(profilePhoto.webp)} />}
              <img src={withBase(profilePhoto.src)} alt={profilePhoto.alt} width="1200" height="1500" loading="lazy" decoding="async" data-parallax="5" />
            </picture>
          </figure>
          <figure className="about__detail" data-reveal="clip">
            <Picture
              slug="hand-painted-bluebirds-wall-art"
              alt="Detail of hand-painted bluebirds on a wall"
              sizes="(min-width: 1024px) 16vw, 40vw"
            />
          </figure>
          <p className="about__caption" data-reveal="up">
            <span>John Joseph</span>
            <span>{siteConfig.location.locality}, {siteConfig.location.state}</span>
          </p>
        </div>

        <div className="about__content">
          <p className="label" data-reveal="up">
            <span className="label__rule" aria-hidden="true" />
            The person behind the work
          </p>
          <h2 className="h2" id="about-title" data-split>
            Every detail has a <em>purpose.</em>
          </h2>
          <div className="about__text">
            <p className="lead" data-reveal="up">
              I’m John Joseph, an interior finishing and decorative works professional based in Muriyad, Kerala. I enjoy transforming
              ordinary spaces through thoughtful ceiling designs, decorative finishes, artistic details and carefully executed work.
            </p>
            <p data-reveal="up">
              A ceiling, a prayer corner, a garden or a painted wall — each one gets the same patience and the same eye for the
              small things that make a space feel finished.
            </p>
          </div>

          <dl className="facts">
            <div className="facts__row" data-reveal="up">
              <dt>Name</dt>
              <dd>{siteConfig.name}</dd>
            </div>
            <div className="facts__row" data-reveal="up">
              <dt>Based in</dt>
              <dd>{locationFull}</dd>
            </div>
            <div className="facts__row" data-reveal="up">
              <dt>Experience</dt>
              <dd>{siteConfig.experiencePeriod}</dd>
            </div>
            <div className="facts__row" data-reveal="up">
              <dt>Areas of work</dt>
              <dd>
                <ul className="tags">
                  {AREAS.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
