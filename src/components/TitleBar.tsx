const TitleBar: React.FC = () => {

  return (
  <div className="group flex justify-center " >
        <div className="absolute antialiased items-center -translate-y-full -translate-x-1/2 justify-center h-10 group-hover:translate-y-0 p-2  pl-10 transition-all duration-400 w-100 bg-secondary shadow-md text-lg font-mono text-black text-left rounded-b-sm">Harden Your Launch</div>
        <div className="absolute antialiased items-center -translate-y-full translate-x-1/2 justify-center h-10 group-hover:translate-y-0 p-2  pr-10 transition-all duration-400 w-100 bg-secondary shadow-md text-lg font-mono text-black text-right rounded-b-sm">by Levi Stalcup</div>
        <div className="fixed antialiased z-10 bg-primary p-2 shadow-sm text-2xl font-sans font-bold text-secondary-900 rounded-b-md">Launch Turtle</div>
</div>
  );
};

export default TitleBar;

