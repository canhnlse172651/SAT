import type { PhotoKind, ProfilePhoto } from '@sat/shared';
import { Avatar, Icon, IconButton } from '../../components';

/**
 * The wall header of S10 (AC-15.1, AC-15.3, AC-15.4) and S12 (AC-8.1): cover across the width, round avatar on its lower
 * edge, name and a line under it. `onChange` adds the camera buttons "Đổi ảnh bìa" / "Đổi ảnh đại diện" (S10 only).
 */
export function ProfileHeader({
  name,
  line,
  avatar,
  cover,
  onChange,
}: {
  name: string;
  line?: string;
  avatar: ProfilePhoto;
  cover: ProfilePhoto;
  onChange?: (kind: PhotoKind) => void;
}) {
  return (
    <header className="card pf-head">
      <div className="pf-cover">
        {cover ? (
          <img className="pf-cover__img" src={cover.url} alt={`Ảnh bìa của ${name}`} />
        ) : (
          <span className="pf-cover__default" role="img" aria-label={`Ảnh bìa của ${name}`} />
        )}
        {onChange && (
          <IconButton
            className="pf-cam pf-cam--cover"
            aria-label="Đổi ảnh bìa"
            icon={<Icon name="camera" size={20} />}
            onClick={() => onChange('cover')}
          />
        )}
      </div>
      <div className="pf-id">
        <div className="pf-av">
          <span role="img" aria-label={`Ảnh đại diện của ${name}`} className="pf-av__ring">
            <span aria-hidden="true">
              <Avatar name={name} src={avatar?.url} size="xxl" />
            </span>
          </span>
          {onChange && (
            <IconButton
              className="pf-cam pf-cam--avatar"
              aria-label="Đổi ảnh đại diện"
              icon={<Icon name="camera" size={18} />}
              onClick={() => onChange('avatar')}
            />
          )}
        </div>
        <div className="pf-who">
          <h1 className="pf-name" title={name}>
            {name}
          </h1>
          {line && <p className="pf-line">{line}</p>}
        </div>
      </div>
    </header>
  );
}
