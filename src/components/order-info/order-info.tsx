import { FC, useEffect, useMemo } from 'react';
import { Preloader } from '../ui/preloader';
import { OrderInfoUI } from '../ui/order-info';
import { TIngredient } from '@utils-types';
import { useDispatch, useSelector } from '../../services/store';
import { useLocation, useParams } from 'react-router-dom';
import { fetchOrderById } from '../../services/slices/orderDetailsSlice';
import styles from './order-info.module.css';
import { fetchIngredients } from '../../services/slices/ingredientsSlice';
export const OrderInfo: FC = () => {
  const dispatch = useDispatch();
  const { number } = useParams();
  const orderData = useSelector((state) => state.orderDetails.order);
  const ingredients = useSelector((state) => state.ingredients.ingredients);
  const location = useLocation();
  const isModal = !!location.state?.background;

  useEffect(() => {
    if (number) {
      dispatch(fetchOrderById(number));
    }
  }, [dispatch, number]);

  useEffect(() => {
    if (!ingredients.length) {
      dispatch(fetchIngredients());
    }
  }, [dispatch, ingredients.length]);
  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = {
      [key: string]: TIngredient & { count: number };
    };

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    return <Preloader />;
  }
  return (
    <div className={styles.orderdetailsContainer}>
      {!isModal && (
        <h3 className={`${styles.detailsTitle} text text_type_main-large`}>
          Детали заказа
        </h3>
      )}
      <OrderInfoUI orderInfo={orderInfo} />;
    </div>
  );
};
