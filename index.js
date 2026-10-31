import 'react-native-gesture-handler';
import { LogBox } from 'react-native';
import { registerRootComponent } from 'expo';
import App from './src/App';

LogBox.ignoreLogs(['[Reanimated]']);

registerRootComponent(App);
