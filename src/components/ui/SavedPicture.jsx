import { useState } from 'react';
import { photoUrl } from '../../utils/photoUrl.js';

// Shows the first picture that loads. 'instead' is shown when there is none, so a bill never has a broken picture.
export function SavedPicture({ keys, instead = null, ...props }) {
  const [broken, setBroken] = useState([]);
  const key = keys.find((item) => item && !broken.includes(item));
  return key ? <img key={key} src={photoUrl(key)} {...props} onError={() => setBroken((now) => [...now, key])} /> : instead;
}
