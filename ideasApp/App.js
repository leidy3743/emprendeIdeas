import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import IdeaList from "./screens/IdeaList";
import IdeaForm from "./screens/IdeaForm";
import IdeaDetail from "./screens/IdeaDetail";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Lista de Ideas">
        <Stack.Screen 
          name="Lista de Ideas" 
          component={IdeaList}
          options={{ title: 'Lista de Ideas' }}
        />
        <Stack.Screen 
          name="Nueva Idea" 
          component={IdeaForm}
          options={{ title: 'Nueva Idea' }}
        />
        <Stack.Screen 
          name="Detalle" 
          component={IdeaDetail}
          options={{ title: 'Detalle de la Idea' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
