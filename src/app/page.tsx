import WalkInLazy from '@/components/walkin/WalkInLazy';
import Marquee from '@/components/Marquee';
import Rack from '@/components/Rack';
import Showcase360 from '@/components/Showcase360';
import { Lookbook, NewArrivals, Newsletter, Occasions, Story, Visit } from '@/components/HomeSections';

export default function Home() {
  return (
    <>
      <WalkInLazy />
      <Marquee />
      <NewArrivals />
      <Rack />
      <Showcase360 />
      <Occasions />
      <Lookbook />
      <Story />
      <Visit />
      <Newsletter />
    </>
  );
}
