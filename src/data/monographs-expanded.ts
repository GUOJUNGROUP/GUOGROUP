import base from './monographs.json';
import part1 from './monograph-expansions/part1.json';
import part2 from './monograph-expansions/part2.json';
import part3 from './monograph-expansions/part3.json';
import part4 from './monograph-expansions/part4.json';
import part5 from './monograph-expansions/part5.json';
import part6 from './monograph-expansions/part6.json';
import uploaded from './monographs-uploaded.json';

type Expansion = {
  slug: string;
  readTime: string;
  sections: Array<{
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
  }>;
};

const expansions = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6] as Expansion[];
const bySlug = new Map(expansions.map((item) => [item.slug, item]));

const monographs = [
  ...base.map((post) => {
    const extra = bySlug.get(post.slug);
    if (!extra) return post;
    return {
      ...post,
      readTime: extra.readTime,
      sections: [...post.sections, ...extra.sections],
    };
  }),
  ...(uploaded as typeof base),
];

export default monographs;
