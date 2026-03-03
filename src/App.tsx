import Providers from "./provider";
import AppRouter from "./routes/app.routes";

function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}
//const x = 1;
//console.log(x);

export default App;
