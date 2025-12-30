'use client';

import JobList from './jobList';
import Schedula from './Schedula';
import SchedulaOptions from './SchedulaOptions';

const page = () => {
  return (
    <div className=" p-6 w-full">
      <div>
        <h1 className=" text-2xl font-bold">Chú trình của nhà máy</h1>
      </div>
      <div>
        <>
          <JobList></JobList>
          <Schedula></Schedula>
          <SchedulaOptions></SchedulaOptions>
        </>
      </div>
    </div>
  );
};

export default page;
