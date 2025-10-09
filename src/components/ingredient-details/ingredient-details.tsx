import { FC, useEffect } from 'react';
import { Preloader } from '../ui/preloader';
import { IngredientDetailsUI } from '../ui/ingredient-details';
import { useSelector, useDispatch } from '../../services/store';
import { useLocation, useParams } from 'react-router-dom';
import { fetchIngredientById } from '../../services/slices/ingredientDetailsSlice';
import styles from './ingredient-details.module.css';
export const IngredientDetails: FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const location = useLocation();
  const isModal = !!location.state?.background;
  const { ingredient, isLoading } = useSelector(
    (state) => state.ingredientDetails
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchIngredientById(id));
    }
  }, [dispatch, id]);

  if (isLoading || !ingredient) {
    return <Preloader />;
  }

  return (
    <div className={styles.detailsContainer}>
      {!isModal && (
        <h3 className={`${styles.detailsTitle} text text_type_main-large`}>
          Детали ингредиента
        </h3>
      )}
      <IngredientDetailsUI ingredientData={ingredient} />
    </div>
  );
};
